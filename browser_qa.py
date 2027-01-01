#!/usr/bin/env python3
"""Browser QA check for Antigravity Documentary Studio render mode.

Validates:
  - Required project files and Playwright/Chromium dependencies
  - Local HTTP serving of index.html?render=1 with correct ES module MIME types
  - Zero uncaught JS errors or local resource load failures
  - window.AntigravityStudio API availability (including seekFrame, ready, getFrameCount)
  - Render mode activation, hidden studio chrome, and exact 1080x1920 stage geometry
  - Timeline duration (15.0s) and frame count (360 frames at 24 FPS)
  - Frame capture across all 4 documentary acts plus start/end frames
  - Pixel-level sanity (non-empty 1080x1920 PNGs, distinct frames across acts,
    and deterministic repeat capture when seeking back to the same frame)
"""

from __future__ import annotations

import argparse
import functools
import hashlib
import http.server
import socketserver
import struct
import sys
import tempfile
import threading
from pathlib import Path
from typing import Any


ROOT_DIR = Path(__file__).resolve().parent
EXPECTED_WIDTH = 1080
EXPECTED_HEIGHT = 1920
EXPECTED_FPS = 24
EXPECTED_DURATION = 15.0
EXPECTED_FRAMES = 360
SAMPLE_FRAMES = (
    (0, "Start curtain (0.00s)"),
    (36, "ACT I slate (1.50s)"),
    (120, "ACT II quote (5.00s)"),
    (228, "ACT III hero title (9.50s)"),
    (300, "ACT IV credit slate (12.50s)"),
    (359, "Final frame (14.96s)"),
)
REQUIRED_API_METHODS = (
    "seekFrame",
    "seekExact",
    "getFrameCount",
    "setRenderMode",
    "isRenderMode",
    "getScale",
    "getTimeline",
)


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


def parse_png_dimensions(png_bytes: bytes) -> tuple[int, int]:
    """Read width and height from a PNG IHDR chunk without extra libraries."""
    if len(png_bytes) < 24 or png_bytes[:8] != b"\x89PNG\r\n\x1a\n":
        raise ValueError("Captured bytes are not a valid PNG image.")
    if png_bytes[12:16] != b"IHDR":
        raise ValueError("PNG missing expected IHDR chunk.")
    return struct.unpack(">II", png_bytes[16:24])


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run headless Chromium QA checks on Antigravity Studio.")
    parser.add_argument("--root", default=str(ROOT_DIR), help="Project root directory.")
    parser.add_argument(
        "--font-timeout-ms",
        type=int,
        default=5000,
        help="Timeout waiting for document.fonts.ready before continuing with fallback fonts (default: 5000).",
    )
    parser.add_argument(
        "--save-samples",
        default="",
        help="Optional directory to save captured QA sample PNGs for manual inspection.",
    )
    return parser.parse_args()


def record(results: list[tuple[str, bool, str]], name: str, passed: bool, detail: str) -> None:
    results.append((name, bool(passed), detail))
    tag = "PASS" if passed else "FAIL"
    print(f"[{tag}] {name}: {detail}")


def check_dependencies(root_dir: Path) -> Any:
    for rel in ("index.html", "src/vendor/gsap.min.js", "src/js/main.js"):
        path = root_dir / rel
        if not path.is_file():
            raise RuntimeError(f"Missing required project file: {path}")

    try:
        from playwright.sync_api import sync_playwright
    except ImportError as exc:
        raise RuntimeError(
            "Missing Python package 'playwright'. Install it with:\n"
            "  pip install playwright\n"
            "  playwright install chromium"
        ) from exc
    return sync_playwright


def run_qa(args: argparse.Namespace) -> int:
    root_dir = Path(args.root).resolve()
    try:
        sync_playwright = check_dependencies(root_dir)
    except RuntimeError as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

    results: list[tuple[str, bool, str]] = []
    warnings: list[str] = []
    page_errors: list[str] = []
    local_console_errors: list[str] = []
    local_failed_requests: list[str] = []

    save_dir: Path | None = Path(args.save_samples).resolve() if args.save_samples else None
    temp_dir_ctx = None
    if save_dir is not None:
        save_dir.mkdir(parents=True, exist_ok=True)
        out_dir = save_dir
    else:
        temp_dir_ctx = tempfile.TemporaryDirectory(prefix="ag_browser_qa_")
        out_dir = Path(temp_dir_ctx.name)

    server, thread, base_url = start_local_server(root_dir)
    url = f"{base_url}/index.html?render=1"
    print(f"Serving {root_dir} at {base_url}")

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
                    "Try running `playwright install chromium` (and `playwright install-deps chromium` on Linux). "
                    f"Original error: {exc}"
                ) from exc

            try:
                context = browser.new_context(
                    viewport={"width": EXPECTED_WIDTH, "height": EXPECTED_HEIGHT},
                    device_scale_factor=1,
                )
                page = context.new_page()

                def on_page_error(err: Any) -> None:
                    page_errors.append(str(err))

                def on_console(msg: Any) -> None:
                    if msg.type != "error":
                        return
                    text = msg.text
                    loc_url = (msg.location or {}).get("url", "")
                    if loc_url and not loc_url.startswith(base_url):
                        warnings.append(f"External console error ({loc_url}): {text}")
                    else:
                        local_console_errors.append(f"{text} ({loc_url})" if loc_url else text)

                def on_request_failed(req: Any) -> None:
                    req_url = req.url
                    failure = req.failure or "failed"
                    if req_url.startswith(base_url):
                        local_failed_requests.append(f"{req_url} ({failure})")
                    else:
                        warnings.append(f"External resource unavailable ({req_url}): {failure}")

                page.on("pageerror", on_page_error)
                page.on("console", on_console)
                page.on("requestfailed", on_request_failed)

                # Navigate and wait for DOM; external Google Fonts must not hang offline runs.
                response = page.goto(url, wait_until="domcontentloaded", timeout=30000)
                status = response.status if response else None
                record(results, "page_load_http", status == 200, f"HTTP {status} for {url}")

                # Wait for GSAP bootstrap & window.AntigravityStudio API
                page.wait_for_function("() => Boolean(window.AntigravityStudio)", timeout=15000)

                api_info = page.evaluate(
                    """(methods) => {
                        const api = window.AntigravityStudio;
                        const missing = methods.filter((m) => typeof api[m] !== 'function');
                        return {
                            version: api.version,
                            hasReady: api.ready && typeof api.ready.then === 'function',
                            stage: api.stage,
                            missing,
                        };
                    }""",
                    list(REQUIRED_API_METHODS),
                )
                record(
                    results,
                    "studio_api_surface",
                    api_info["hasReady"] and not api_info["missing"],
                    f"version={api_info['version']}, hasReady={api_info['hasReady']}, missing={api_info['missing']}",
                )

                # Wait for fonts readiness with bounded timeout
                font_status = page.evaluate(
                    """async (timeoutMs) => {
                        const timedOut = Symbol('timeout');
                        const timer = new Promise((resolve) => setTimeout(() => resolve(timedOut), timeoutMs));
                        const outcome = await Promise.race([
                            Promise.resolve(window.AntigravityStudio.ready).then(() => 'ready').catch(() => 'error'),
                            timer,
                        ]);
                        if (outcome === timedOut) return 'timeout';
                        return outcome;
                    }""",
                    args.font_timeout_ms,
                )
                if font_status == "timeout":
                    warnings.append(
                        f"window.AntigravityStudio.ready did not settle within {args.font_timeout_ms}ms "
                        "(likely offline Google Fonts); proceeding with fallback fonts."
                    )
                record(
                    results,
                    "animation_ready",
                    font_status in ("ready", "timeout"),
                    f"ready status={font_status}",
                )

                # Verify render mode, hidden studio chrome, stage box, duration & frame count
                state_info = page.evaluate(
                    """(fps) => {
                        const api = window.AntigravityStudio;
                        const stage = document.getElementById('animation-stage');
                        const rect = stage ? stage.getBoundingClientRect() : null;
                        const tl = api.getTimeline();
                        const hiddenSelectors = ['.studio-header', '.transport-dock', '.cinema-exit-btn', '.studio-sheet'];
                        const visibleChrome = hiddenSelectors.filter((sel) => {
                            const el = document.querySelector(sel);
                            return el && getComputedStyle(el).display !== 'none';
                        });
                        return {
                            isRenderMode: api.isRenderMode(),
                            bodyHasRenderClass: document.body.classList.contains('render-mode'),
                            scale: api.getScale(),
                            stageWidth: rect ? Math.round(rect.width) : 0,
                            stageHeight: rect ? Math.round(rect.height) : 0,
                            duration: tl ? Number(tl.duration().toFixed(6)) : 0,
                            frameCount: api.getFrameCount(fps),
                            visibleChrome,
                        };
                    }""",
                    EXPECTED_FPS,
                )

                record(
                    results,
                    "render_mode_active",
                    state_info["isRenderMode"] and state_info["bodyHasRenderClass"] and not state_info["visibleChrome"],
                    (
                        f"isRenderMode={state_info['isRenderMode']}, "
                        f"bodyClass={state_info['bodyHasRenderClass']}, "
                        f"visibleChrome={state_info['visibleChrome']}"
                    ),
                )
                record(
                    results,
                    "stage_geometry",
                    state_info["stageWidth"] == EXPECTED_WIDTH
                    and state_info["stageHeight"] == EXPECTED_HEIGHT
                    and abs(state_info["scale"] - 1.0) < 1e-4,
                    f"box={state_info['stageWidth']}x{state_info['stageHeight']}, scale={state_info['scale']}",
                )
                record(
                    results,
                    "timeline_spec",
                    abs(state_info["duration"] - EXPECTED_DURATION) < 1e-4
                    and state_info["frameCount"] == EXPECTED_FRAMES,
                    f"duration={state_info['duration']}s, frameCount={state_info['frameCount']} @ {EXPECTED_FPS}fps",
                )

                # Capture representative frames across all acts + determinism check
                captured_hashes: dict[int, str] = {}
                capture_ok = True
                capture_details: list[str] = []

                for frame_idx, label in SAMPLE_FRAMES:
                    seek_time = page.evaluate(
                        """([idx, fps]) => {
                            const t = window.AntigravityStudio.seekFrame(idx, fps);
                            return new Promise((resolve) =>
                                requestAnimationFrame(() => requestAnimationFrame(() => resolve(t)))
                            );
                        }""",
                        [frame_idx, EXPECTED_FPS],
                    )
                    frame_path = out_dir / f"qa_frame_{frame_idx:04d}.png"
                    png_bytes = page.screenshot(path=str(frame_path), type="png", animations="allow")
                    width, height = parse_png_dimensions(png_bytes)
                    digest = hashlib.sha256(png_bytes).hexdigest()
                    captured_hashes[frame_idx] = digest
                    if width != EXPECTED_WIDTH or height != EXPECTED_HEIGHT or not png_bytes:
                        capture_ok = False
                    capture_details.append(f"f{frame_idx}({label},t={seek_time:.3f}s)={width}x{height}/{len(png_bytes)}B")

                record(
                    results,
                    "sample_frame_capture",
                    capture_ok,
                    "; ".join(capture_details),
                )

                unique_hashes = len(set(captured_hashes.values()))
                record(
                    results,
                    "frames_visually_progress",
                    unique_hashes >= 4,
                    f"{unique_hashes}/{len(SAMPLE_FRAMES)} unique frame hashes across acts",
                )

                # Seek back to frame 228 and confirm identical deterministic capture
                repeat_frame = 228
                page.evaluate(
                    """([idx, fps]) => {
                        window.AntigravityStudio.seekFrame(idx, fps);
                        return new Promise((resolve) =>
                            requestAnimationFrame(() => requestAnimationFrame(resolve))
                        );
                    }""",
                    [repeat_frame, EXPECTED_FPS],
                )
                repeat_bytes = page.screenshot(type="png", animations="allow")
                repeat_hash = hashlib.sha256(repeat_bytes).hexdigest()
                record(
                    results,
                    "deterministic_repeat_seek",
                    repeat_hash == captured_hashes[repeat_frame],
                    f"frame {repeat_frame} hash match={repeat_hash == captured_hashes[repeat_frame]} ({repeat_hash[:12]})",
                )

                record(
                    results,
                    "zero_js_and_local_errors",
                    not page_errors and not local_console_errors and not local_failed_requests,
                    (
                        f"pageErrors={len(page_errors)}, "
                        f"localConsoleErrors={len(local_console_errors)}, "
                        f"localFailedRequests={len(local_failed_requests)}"
                    ),
                )
            finally:
                browser.close()
    except Exception as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)
        if temp_dir_ctx is not None:
            temp_dir_ctx.cleanup()

    if warnings:
        print("\nWarnings:")
        for warn in warnings:
            print(f"  [WARN] {warn}")
    if page_errors:
        print("\nPage Errors:")
        for err in page_errors:
            print(f"  - {err}")
    if local_console_errors:
        print("\nLocal Console Errors:")
        for err in local_console_errors:
            print(f"  - {err}")
    if local_failed_requests:
        print("\nLocal Failed Requests:")
        for err in local_failed_requests:
            print(f"  - {err}")

    failed_checks = [name for name, ok, _ in results if not ok]
    print("-" * 68)
    print(f"Browser QA Summary: {len(results) - len(failed_checks)}/{len(results)} checks passed.")
    if failed_checks:
        print("RESULT: FAIL ->", ", ".join(failed_checks))
        return 1
    print("RESULT: PASS")
    return 0


def main() -> int:
    return run_qa(parse_args())


if __name__ == "__main__":
    sys.exit(main())
