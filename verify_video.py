#!/usr/bin/env python3
"""Verify rendered Antigravity Documentary Studio MP4 specifications using ffprobe.

Checks:
  - File exists and is non-empty
  - MP4 container format
  - Exact resolution (default: 1080x1920)
  - Exact duration (default: 15.0 seconds)
  - Constant frame rate (default: 24 FPS; checks both r_frame_rate and avg_frame_rate)
  - Exact decoded frame count (default: 360 frames via ffprobe -count_frames)
  - Video codec (default: h264)
  - Pixel format (default: yuv420p)
  - MP4 fast-start enabled (moov atom precedes mdat atom)
"""

from __future__ import annotations

import argparse
import json
import shutil
import struct
import subprocess
import sys
from fractions import Fraction
from pathlib import Path
from typing import Any


DEFAULT_VIDEO_PATH = Path("output/documentary-short.mp4")
DEFAULT_WIDTH = 1080
DEFAULT_HEIGHT = 1920
DEFAULT_DURATION = 15.0
DEFAULT_FPS = 24
DEFAULT_FRAMES = 360
DEFAULT_CODEC = "h264"
DEFAULT_PIX_FMT = "yuv420p"


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Verify rendered documentary MP4 against studio output specifications."
    )
    parser.add_argument(
        "video",
        nargs="?",
        default=str(DEFAULT_VIDEO_PATH),
        help=f"Path to MP4 file to verify (default: {DEFAULT_VIDEO_PATH})",
    )
    parser.add_argument("--width", type=int, default=DEFAULT_WIDTH, help="Expected width in pixels.")
    parser.add_argument("--height", type=int, default=DEFAULT_HEIGHT, help="Expected height in pixels.")
    parser.add_argument("--duration", type=float, default=DEFAULT_DURATION, help="Expected duration in seconds.")
    parser.add_argument(
        "--duration-tolerance",
        type=float,
        default=0.01,
        help="Allowed duration variance in seconds (default: 0.01).",
    )
    parser.add_argument("--fps", type=int, default=DEFAULT_FPS, help="Expected constant frame rate.")
    parser.add_argument("--frames", type=int, default=DEFAULT_FRAMES, help="Expected decoded frame count.")
    parser.add_argument("--codec", default=DEFAULT_CODEC, help="Expected video codec name (default: h264).")
    parser.add_argument("--pix-fmt", default=DEFAULT_PIX_FMT, help="Expected pixel format (default: yuv420p).")
    parser.add_argument("--json", action="store_true", help="Emit machine-readable JSON report.")
    return parser.parse_args()


def parse_fraction(raw: str | None) -> Fraction | None:
    if not raw or raw in ("0/0", "N/A"):
        return None
    try:
        return Fraction(raw)
    except (ValueError, ZeroDivisionError):
        return None


def inspect_mp4_atoms(video_path: Path) -> tuple[bool, str]:
    """Return (faststart_ok, detail) by scanning top-level ISO BMFF box headers."""
    file_size = video_path.stat().st_size
    offset = 0
    atoms: list[tuple[str, int]] = []

    with video_path.open("rb") as fh:
        while offset + 8 <= file_size:
            fh.seek(offset)
            header = fh.read(8)
            if len(header) < 8:
                break
            box_size, raw_type = struct.unpack(">I4s", header)
            box_type = raw_type.decode("ascii", errors="replace")

            if box_size == 1:
                ext = fh.read(8)
                if len(ext) < 8:
                    return False, "truncated extended-size MP4 box header"
                box_size = struct.unpack(">Q", ext)[0]
                if box_size < 16:
                    return False, f"invalid extended MP4 box size {box_size} for '{box_type}'"
            elif box_size == 0:
                box_size = file_size - offset
            elif box_size < 8:
                return False, f"invalid MP4 box size {box_size} for '{box_type}'"

            atoms.append((box_type, offset))
            if offset + box_size > file_size:
                return False, f"MP4 box '{box_type}' extends past end of file"
            offset += box_size

    moov_offsets = [pos for name, pos in atoms if name == "moov"]
    mdat_offsets = [pos for name, pos in atoms if name == "mdat"]
    if not moov_offsets:
        return False, "missing 'moov' atom"
    if not mdat_offsets:
        return False, "missing 'mdat' atom"

    moov_pos = moov_offsets[0]
    mdat_pos = mdat_offsets[0]
    if moov_pos < mdat_pos:
        return True, f"moov@{moov_pos} < mdat@{mdat_pos}"
    return False, f"moov@{moov_pos} >= mdat@{mdat_pos} (not fast-start)"


def run_ffprobe(ffprobe_bin: str, video_path: Path) -> dict[str, Any]:
    cmd = [
        ffprobe_bin,
        "-v",
        "error",
        "-count_frames",
        "-select_streams",
        "v:0",
        "-show_entries",
        (
            "stream=codec_name,profile,pix_fmt,width,height,r_frame_rate,"
            "avg_frame_rate,nb_frames,nb_read_frames,duration,"
            "sample_aspect_ratio,display_aspect_ratio"
        ),
        "-show_entries",
        "format=format_name,duration,size,bit_rate",
        "-of",
        "json",
        str(video_path),
    ]
    result = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if result.returncode != 0:
        stderr = result.stderr.strip() or result.stdout.strip() or "unknown ffprobe error"
        raise RuntimeError(f"ffprobe failed (exit {result.returncode}): {stderr}")
    try:
        return json.loads(result.stdout)
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Unable to parse ffprobe JSON output: {exc}") from exc


def add_check(checks: list[dict[str, Any]], name: str, passed: bool, expected: str, actual: str) -> None:
    checks.append(
        {
            "check": name,
            "passed": bool(passed),
            "expected": expected,
            "actual": actual,
        }
    )


def verify_video(args: argparse.Namespace) -> tuple[bool, list[dict[str, Any]], dict[str, Any]]:
    checks: list[dict[str, Any]] = []
    meta: dict[str, Any] = {}
    video_path = Path(args.video)

    ffprobe_bin = shutil.which("ffprobe")
    if not ffprobe_bin:
        raise RuntimeError(
            "Missing required dependency 'ffprobe'. Install FFmpeg (e.g., "
            "`sudo apt-get install -y ffmpeg` on Ubuntu/Debian, `brew install ffmpeg` on macOS, "
            "or add FFmpeg bin/ to PATH on Windows)."
        )

    if not video_path.exists():
        add_check(checks, "file_exists", False, str(video_path), "missing")
        return False, checks, meta

    file_size = video_path.stat().st_size
    meta["path"] = str(video_path)
    meta["size_bytes"] = file_size
    add_check(checks, "file_non_empty", file_size > 0, "> 0 bytes", f"{file_size} bytes")
    if file_size == 0:
        return False, checks, meta

    probe = run_ffprobe(ffprobe_bin, video_path)
    streams = probe.get("streams") or []
    fmt = probe.get("format") or {}

    if not streams:
        add_check(checks, "video_stream_present", False, "1 video stream", "0 video streams")
        return False, checks, meta

    stream = streams[0]
    format_name = str(fmt.get("format_name", ""))
    format_names = {part.strip() for part in format_name.split(",") if part.strip()}
    add_check(
        checks,
        "container_mp4",
        "mp4" in format_names,
        "mp4",
        format_name or "unknown",
    )

    width = stream.get("width")
    height = stream.get("height")
    add_check(
        checks,
        "resolution",
        width == args.width and height == args.height,
        f"{args.width}x{args.height}",
        f"{width}x{height}",
    )

    # Check stream duration when available, falling back to format duration.
    raw_duration = stream.get("duration") or fmt.get("duration")
    try:
        duration = float(raw_duration) if raw_duration is not None else None
    except ValueError:
        duration = None

    if duration is None:
        add_check(checks, "duration", False, f"{args.duration:.3f}s", "unavailable")
    else:
        add_check(
            checks,
            "duration",
            abs(duration - args.duration) <= args.duration_tolerance,
            f"{args.duration:.3f}s (+/-{args.duration_tolerance:.3f}s)",
            f"{duration:.6f}s",
        )

    expected_fps = Fraction(args.fps, 1)
    r_fps_raw = stream.get("r_frame_rate")
    avg_fps_raw = stream.get("avg_frame_rate")
    r_fps = parse_fraction(r_fps_raw)
    avg_fps = parse_fraction(avg_fps_raw)

    fps_ok = (r_fps == expected_fps) and (avg_fps == expected_fps)
    add_check(
        checks,
        "constant_frame_rate",
        fps_ok,
        f"r_frame_rate={args.fps}/1, avg_frame_rate={args.fps}/1",
        f"r_frame_rate={r_fps_raw}, avg_frame_rate={avg_fps_raw}",
    )

    raw_read_frames = stream.get("nb_read_frames")
    raw_header_frames = stream.get("nb_frames")
    try:
        read_frames = int(raw_read_frames) if raw_read_frames not in (None, "N/A") else None
    except ValueError:
        read_frames = None
    try:
        header_frames = int(raw_header_frames) if raw_header_frames not in (None, "N/A") else None
    except ValueError:
        header_frames = None

    frames_ok = (read_frames == args.frames) and (
        header_frames is None or header_frames == args.frames
    )
    add_check(
        checks,
        "frame_count",
        frames_ok,
        str(args.frames),
        f"decoded={read_frames}, header={header_frames}",
    )

    codec_name = str(stream.get("codec_name", ""))
    add_check(checks, "video_codec", codec_name == args.codec, args.codec, codec_name or "unknown")

    pix_fmt = str(stream.get("pix_fmt", ""))
    add_check(checks, "pixel_format", pix_fmt == args.pix_fmt, args.pix_fmt, pix_fmt or "unknown")

    faststart_ok, faststart_detail = inspect_mp4_atoms(video_path)
    add_check(checks, "mp4_faststart", faststart_ok, "moov before mdat", faststart_detail)

    meta.update(
        {
            "format_name": format_name,
            "codec_name": codec_name,
            "profile": stream.get("profile"),
            "pix_fmt": pix_fmt,
            "width": width,
            "height": height,
            "sar": stream.get("sample_aspect_ratio"),
            "dar": stream.get("display_aspect_ratio"),
            "r_frame_rate": r_fps_raw,
            "avg_frame_rate": avg_fps_raw,
            "duration": duration,
            "nb_frames": header_frames,
            "nb_read_frames": read_frames,
            "bit_rate": fmt.get("bit_rate"),
            "faststart": faststart_ok,
        }
    )

    all_passed = all(item["passed"] for item in checks)
    return all_passed, checks, meta


def main() -> int:
    args = parse_args()
    try:
        passed, checks, meta = verify_video(args)
    except Exception as exc:
        if args.json:
            print(json.dumps({"passed": False, "error": str(exc)}, indent=2))
        else:
            print(f"[ERROR] {exc}", file=sys.stderr)
        return 1

    if args.json:
        print(json.dumps({"passed": passed, "metadata": meta, "checks": checks}, indent=2))
    else:
        print(f"Video Verification Report: {args.video}")
        print("-" * 68)
        for item in checks:
            status = "PASS" if item["passed"] else "FAIL"
            print(f"[{status}] {item['check']}: actual={item['actual']} (expected={item['expected']})")
        print("-" * 68)
        if meta.get("size_bytes") is not None:
            size_mb = meta["size_bytes"] / (1024 * 1024)
            print(
                f"Summary: {meta.get('width')}x{meta.get('height')} | "
                f"{meta.get('codec_name')} ({meta.get('pix_fmt')}) | "
                f"{meta.get('nb_read_frames')} frames @ {meta.get('r_frame_rate')} fps | "
                f"{meta.get('duration')}s | {size_mb:.2f} MiB"
            )
        print("RESULT:", "PASS" if passed else "FAIL")

    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
