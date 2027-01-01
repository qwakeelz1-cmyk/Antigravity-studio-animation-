#!/usr/bin/env python3
"""Deterministic video renderer for Antigravity Documentary Studio.

Pipeline:
  1. Validate dependencies (Python Playwright, Chromium, ffmpeg, ffprobe, studio files)
  2. Serve the repository locally on 127.0.0.1 with proper ES module MIME types
  3. Launch headless Chromium at exact 1080x1920 (device_scale_factor=1)
  4. Load index.html?render=1 and verify window.AntigravityStudio.seekFrame(i, 24)
  5. Capture 360 numbered PNG frames (frame_0000.png .. frame_0359.png) to temp/frames/
  6. Assemble PNG sequence into output/documentary-short.mp4 with FFmpeg:
       H.264 (libx264), yuv420p, constant 24 FPS, 15.0s, 360 frames, +faststart
  7. Log all operations and errors to logs/render.log
"""

from __future__ import annotations

import argparse
import functools
import http.server
import logging
import shutil
import socketserver
import subprocess
import sys
import threading
import time
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parent
DEFAULT_OUTPUT = Path("output/documentary-short.mp4")
DEFAULT_FRAMES_DIR = Path("temp/frames")
DEFAULT_LOG_FILE = Path("logs/render.log")
DEFAULT_WIDTH = 1080
DEFAULT_HEIGHT = 1920
DEFAULT_FPS = 24
DEFAULT_DURATION = 15.0
DEFAULT_TOTAL_FRAMES = 360
DEFAULT_CRF = 18
DEFAULT_PRESET = "medium"


class StudioStaticHandler(http.server.SimpleHTTPRequestHandler):
    """Static handler with explicit MIME types for ES modules and PWA assets."""

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".mjs": "application/javascript",
        ".css": "text/css",
        ".html": "text/html",
        ".json": "application/json",
        ".svg": "image/svg+xml",
        ".webmanifest": "application/manifest+json",
    }

    def log_message(self, format: str, *args: Any) -> None:
        return


class ReusableThreadingHTTPServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_local_server(root_dir: Path) -> tuple[ReusableThreadingHTTPServer, threading.Thread, str]:
    handler = functools.partial(StudioStaticHandler, directory=str(root_dir))
    server = ReusableThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, thread, f"http://127.0.0.1:{port}"


def setup_logging(log_path: Path) -> logging.Logger:
    log_path.parent.mkdir(parents=True, exist_ok=True)
    logger = logging.getLogger("antigravity.render")
    logger.setLevel(logging.INFO)
    logger.handlers.clear()

    formatter = logging.Formatter(
        fmt="%(asctime)s | %(levelname)-7s | %(message)s",
        datefmt="%Y-%m-%d %H:%M:%S",
    )

    file_handler = logging.FileHandler(log_path, mode="w", encoding="utf-8")
    file_handler.setFormatter(formatter)
    logger.addHandler(file_handler)

    stream_handler = logging.StreamHandler(sys.stdout)
    stream_handler.setFormatter(formatter)
    logger.addHandler(stream_handler)

    return logger


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Render 1080x1920 24 FPS H.264 MP4 from Antigravity Documentary Studio."
    )
    parser.add_argument("--root", default=str(ROOT_DIR), help="Project root directory.")
    parser.add_argument("--output", default=str(DEFAULT_OUTPUT), help=f"Output MP4 path (default: {DEFAULT_OUTPUT}).")
    parser.add_argument(
        "--frames-dir",
        default=str(DEFAULT_FRAMES_DIR),
        help=f"Directory for numbered PNG frames (default: {DEFAULT_FRAMES_DIR}).",
    )
    parser.add_argument("--log-file", default=str(DEFAULT_LOG_FILE), help=f"Log file path (default: {DEFAULT_LOG_FILE}).")
    parser.add_argument("--width", type=int, default=DEFAULT_WIDTH, help="Stage width in pixels (default: 1080).")
    parser.add_argument("--height", type=int, default=DEFAULT_HEIGHT, help="Stage height in pixels (default: 1920).")
    parser.add_argument("--fps", type=int, default=DEFAULT_FPS, help="Constant frames per second (default: 24).")
    parser.add_argument("--frames", type=int, default=DEFAULT_TOTAL_FRAMES, help="Total frame count (default: 360).")
    parser.add_argument("--crf", type=int, default=DEFAULT_CRF, help="x264 CRF quality factor (default: 18).")
    parser.add_argument("--preset", default=DEFAULT_PRESET, help="x264 encoding preset (default: medium).")
    parser.add_argument(
        "--font-timeout-ms",
        type=int,
        default=5000,
        help="Max time to wait for document.fonts.ready before falling back (default: 5000ms).",
    )
    parser.add_argument(
        "--clean-frames",
        action="store_true",
        help="Delete numbered PNG frames from frames-dir after successful MP4 assembly.",
    )
    return parser.parse_args()


def check_dependencies(root_dir: Path, logger: logging.Logger) -> tuple[Any, str, str]:
    for rel in ("index.html", "src/vendor/gsap.min.js", "src/js/main.js"):
        required_path = root_dir / rel
        if not required_path.is_file():
            raise RuntimeError(f"Missing required project file: {required_path}")

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        raise RuntimeError(
            "Missing required dependency 'ffmpeg'. Install FFmpeg (e.g., "
            "`sudo apt-get install -y ffmpeg` on Ubuntu/Debian, `brew install ffmpeg` on macOS, "
            "or add FFmpeg bin/ to PATH on Windows)."
        )

    ffprobe_bin = shutil.which("ffprobe")
    if not ffprobe_bin:
        raise RuntimeError(
            "Missing required dependency 'ffprobe' (typically bundled with FFmpeg)."
        )

    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        raise RuntimeError(
            "Missing Python package 'playwright'. Install it with:\n"
            "  pip install playwright\n"
            "  playwright install chromium"
        ) from exc

    logger.info("Dependency check passed: ffmpeg=%s, ffprobe=%s, playwright=installed", ffmpeg_bin, ffprobe_bin)
    return sync_playwright, ffmpeg_bin, ffprobe_bin


def clear_stale_frames(frames_dir: Path, logger: logging.Logger) -> None:
    frames_dir.mkdir(parents=True, exist_ok=True)
    stale = list(frames_dir.glob("frame_*.png"))
    if stale:
        for path in stale:
            path.unlink()
        logger.info("Removed %d stale frame PNG(s) from %s", len(stale), frames_dir)


def capture_frames(
    *,
    sync_playwright: Any,
    root_dir: Path,
    frames_dir: Path,
    width: int,
    height: int,
    fps: int,
    total_frames: int,
    font_timeout_ms: int,
    logger: logging.Logger,
) -> None:
    server, thread, base_url = start_local_server(root_dir)
    target_url = f"{base_url}/index.html?render=1"
    page_errors: list[str] = []
    local_errors: list[str] = []

    logger.info("Starting local HTTP server at %s serving %s", base_url, root_dir)
    capture_start = time.monotonic()

    try:
        with sync_playwright() as p:
            try:
                browser = p.chromium.launch(
                    headless=True,
                    args=["--disable-dev-shm-usage", "--no-sandbox"],
                )
            except Exception as exc:
                raise RuntimeError(
                    "Failed to launch headless Chromium via Playwright. "
                    "Run `playwright install chromium` (and `playwright install-deps chromium` on Linux). "
                    f"Original error: {exc}"
                ) from exc

            try:
                context = browser.new_context(
                    viewport={"width": width, "height": height},
                    device_scale_factor=1,
                )
                page = context.new_page()

                def on_page_error(err: Any) -> None:
                    page_errors.append(str(err))
                    logger.error("Browser pageerror: %s", err)

                def on_console(msg: Any) -> None:
                    if msg.type != "error":
                        return
                    loc_url = (msg.location or {}).get("url", "")
                    if loc_url and not loc_url.startswith(base_url):
                        logger.warning("External console error (%s): %s", loc_url, msg.text)
                    else:
                        local_errors.append(msg.text)
                        logger.error("Local console error (%s): %s", loc_url or "page", msg.text)

                def on_request_failed(req: Any) -> None:
                    if req.url.startswith(base_url):
                        local_errors.append(f"Request failed: {req.url} ({req.failure})")
                        logger.error("Local request failed: %s (%s)", req.url, req.failure)
                    else:
                        logger.warning("External resource unavailable (%s): %s", req.url, req.failure)

                page.on("pageerror", on_page_error)
                page.on("console", on_console)
                page.on("requestfailed", on_request_failed)

                logger.info("Loading %s at %dx%d (deviceScaleFactor=1)", target_url, width, height)
                response = page.goto(target_url, wait_until="domcontentloaded", timeout=30000)
                if not response or response.status != 200:
                    status = response.status if response else "None"
                    raise RuntimeError(f"Failed to load {target_url}: HTTP {status}")

                page.wait_for_function("() => Boolean(window.AntigravityStudio)", timeout=15000)

                has_seek_frame = page.evaluate(
                    "() => typeof window.AntigravityStudio?.seekFrame === 'function'"
                )
                if not has_seek_frame:
                    raise RuntimeError(
                        "Expected deterministic API `window.AntigravityStudio.seekFrame(i, fps)` was not found."
                    )

                font_status = page.evaluate(
                    """async (timeoutMs) => {
                        const timedOut = Symbol('timeout');
                        const timer = new Promise((resolve) => setTimeout(() => resolve(timedOut), timeoutMs));
                        return Promise.race([
                            Promise.resolve(window.AntigravityStudio.ready).then(() => 'ready').catch(() => 'error'),
                            timer,
                        ]).then((res) => (res === timedOut ? 'timeout' : res));
                    }""",
                    font_timeout_ms,
                )
                if font_status == "timeout":
                    logger.warning(
                        "Font readiness timed out after %dms (likely offline Google Fonts); using fallback fonts.",
                        font_timeout_ms,
                    )
                else:
                    logger.info("window.AntigravityStudio.ready status: %s", font_status)

                studio_info = page.evaluate(
                    """(fps) => {
                        const api = window.AntigravityStudio;
                        if (!api.isRenderMode()) {
                            api.setRenderMode(true);
                        }
                        const stage = document.getElementById('animation-stage');
                        const rect = stage ? stage.getBoundingClientRect() : null;
                        return {
                            version: api.version,
                            isRenderMode: api.isRenderMode(),
                            frameCount: typeof api.getFrameCount === 'function' ? api.getFrameCount(fps) : null,
                            duration: api.getTimeline()?.duration?.() ?? null,
                            stageWidth: rect ? Math.round(rect.width) : 0,
                            stageHeight: rect ? Math.round(rect.height) : 0,
                        };
                    }""",
                    fps,
                )
                logger.info(
                    "Studio ready: v%s, renderMode=%s, stage=%dx%d, duration=%ss, getFrameCount(%d)=%s",
                    studio_info["version"],
                    studio_info["isRenderMode"],
                    studio_info["stageWidth"],
                    studio_info["stageHeight"],
                    studio_info["duration"],
                    fps,
                    studio_info["frameCount"],
                )

                if studio_info["stageWidth"] != width or studio_info["stageHeight"] != height:
                    raise RuntimeError(
                        f"Stage dimensions mismatch: expected {width}x{height}, "
                        f"got {studio_info['stageWidth']}x{studio_info['stageHeight']}."
                    )

                if studio_info["frameCount"] is not None and studio_info["frameCount"] != total_frames:
                    raise RuntimeError(
                        f"Timeline frame count mismatch at {fps} FPS: "
                        f"studio reports {studio_info['frameCount']}, expected {total_frames}."
                    )

                logger.info("Capturing %d PNG frames to %s ...", total_frames, frames_dir)
                for frame_idx in range(total_frames):
                    page.evaluate(
                        """([idx, fps]) => {
                            window.AntigravityStudio.seekFrame(idx, fps);
                            return new Promise((resolve) =>
                                requestAnimationFrame(() => requestAnimationFrame(resolve))
                            );
                        }""",
                        [frame_idx, fps],
                    )
                    frame_path = frames_dir / f"frame_{frame_idx:04d}.png"
                    page.screenshot(path=str(frame_path), type="png", animations="allow")

                    if (frame_idx + 1) % fps == 0 or frame_idx == total_frames - 1:
                        elapsed = time.monotonic() - capture_start
                        logger.info(
                            "Captured frame %3d/%d (%.2fs elapsed, t=%.2fs)",
                            frame_idx + 1,
                            total_frames,
                            elapsed,
                            (frame_idx + 1) / fps,
                        )

                if page_errors or local_errors:
                    raise RuntimeError(
                        f"Encountered browser error(s) during capture: "
                        f"pageErrors={page_errors}, localErrors={local_errors}"
                    )
            finally:
                browser.close()
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)

    elapsed = time.monotonic() - capture_start
    logger.info("Frame capture complete: %d frames in %.2fs", total_frames, elapsed)


def assemble_mp4(
    *,
    ffmpeg_bin: str,
    frames_dir: Path,
    output_path: Path,
    width: int,
    height: int,
    fps: int,
    total_frames: int,
    crf: int,
    preset: str,
    logger: logging.Logger,
) -> None:
    captured_count = len(list(frames_dir.glob("frame_*.png")))
    if captured_count != total_frames:
        raise RuntimeError(
            f"Expected {total_frames} PNG frames in {frames_dir}, found {captured_count}."
        )

    output_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_output = output_path.with_name(f".{output_path.stem}.tmp{output_path.suffix}")
    if tmp_output.exists():
        tmp_output.unlink()

    cmd = [
        ffmpeg_bin,
        "-y",
        "-hide_banner",
        "-loglevel",
        "warning",
        "-framerate",
        str(fps),
        "-start_number",
        "0",
        "-i",
        str(frames_dir / "frame_%04d.png"),
        "-frames:v",
        str(total_frames),
        "-vf",
        f"scale={width}:{height}:flags=lanczos,setsar=1",
        "-r",
        str(fps),
        "-fps_mode",
        "cfr",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        str(crf),
        "-preset",
        preset,
        "-movflags",
        "+faststart",
        str(tmp_output),
    ]

    logger.info("Running FFmpeg encode: %s", " ".join(cmd))
    encode_start = time.monotonic()
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)

    if result.stdout.strip():
        logger.info("FFmpeg stdout: %s", result.stdout.strip())
    if result.stderr.strip():
        level = logging.ERROR if result.returncode != 0 else logging.WARNING
        logger.log(level, "FFmpeg stderr: %s", result.stderr.strip())

    if result.returncode != 0:
        if tmp_output.exists():
            tmp_output.unlink()
        raise RuntimeError(f"FFmpeg encoding failed with exit code {result.returncode}.")

    if not tmp_output.is_file() or tmp_output.stat().st_size == 0:
        raise RuntimeError("FFmpeg finished without producing a non-empty MP4 file.")

    tmp_output.replace(output_path)
    size_mb = output_path.stat().st_size / (1024 * 1024)
    logger.info(
        "MP4 encoded successfully: %s (%.2f MiB, %.2fs encode time)",
        output_path,
        size_mb,
        time.monotonic() - encode_start,
    )


def main() -> int:
    args = parse_args()
    root_dir = Path(args.root).resolve()
    output_path = Path(args.output) if Path(args.output).is_absolute() else root_dir / args.output
    frames_dir = Path(args.frames_dir) if Path(args.frames_dir).is_absolute() else root_dir / args.frames_dir
    log_path = Path(args.log_file) if Path(args.log_file).is_absolute() else root_dir / args.log_file

    logger = setup_logging(log_path)
    logger.info("=== Antigravity Documentary Studio Render Pipeline ===")
    logger.info(
        "Target: %s | %dx%d | %d FPS CFR | %d frames (%.2fs) | H.264 yuv420p +faststart",
        output_path,
        args.width,
        args.height,
        args.fps,
        args.frames,
        args.frames / args.fps,
    )

    try:
        if args.fps <= 0 or args.frames <= 0 or args.width <= 0 or args.height <= 0:
            raise RuntimeError("width, height, fps, and frames must all be positive integers.")
        if args.width % 2 != 0 or args.height % 2 != 0:
            raise RuntimeError("yuv420p requires even width and height dimensions.")

        sync_playwright, ffmpeg_bin, _ffprobe_bin = check_dependencies(root_dir, logger)
        clear_stale_frames(frames_dir, logger)

        capture_frames(
            sync_playwright=sync_playwright,
            root_dir=root_dir,
            frames_dir=frames_dir,
            width=args.width,
            height=args.height,
            fps=args.fps,
            total_frames=args.frames,
            font_timeout_ms=args.font_timeout_ms,
            logger=logger,
        )

        assemble_mp4(
            ffmpeg_bin=ffmpeg_bin,
            frames_dir=frames_dir,
            output_path=output_path,
            width=args.width,
            height=args.height,
            fps=args.fps,
            total_frames=args.frames,
            crf=args.crf,
            preset=args.preset,
            logger=logger,
        )

        if args.clean_frames:
            for png in frames_dir.glob("frame_*.png"):
                png.unlink()
            logger.info("Cleaned up temporary PNG frames from %s", frames_dir)

        logger.info("Render pipeline finished. Run `python3 verify_video.py %s` to verify output.", output_path)
        return 0
    except Exception as exc:
        logger.error("Render failed: %s", exc)
        return 1


if __name__ == "__main__":
    sys.exit(main())
