"""Check the delivered MP3s, including question feedback and caption clocks."""
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import subprocess

import imageio_ffmpeg

root = Path(__file__).resolve().parent.parent
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()


def manifest(name):
    source = (root / "src/content" / name).read_text(encoding="utf-8")
    return json.loads(source[source.index("{"):source.rindex("}") + 1])


def files():
    stories = manifest("storyTimeline.ts")
    lessons = manifest("lessonTiming.ts")
    for voice in ("male", "female"):
        for slug, timeline in stories.items():
            yield f"{voice}/{slug}-complete.mp3", timeline["duration"]
        for slug, times in lessons[voice].items():
            if times[0] != 0 or any(a >= b for a, b in zip(times, times[1:])):
                raise ValueError(f"{voice}/{slug}: invalid cue order")
            base = f"lessons/{voice}/{slug}"
            yield base + ".mp3", times[-1]
            for answer in (0, 1):
                yield f"{base}-{answer}.mp3", None


def measure(track):
    name, expected = track
    result = subprocess.run([
        ffmpeg, "-hide_banner", "-nostats", "-xerror", "-i",
        str(root / "public/audio" / name), "-af",
        "loudnorm=I=-18:TP=-2:LRA=9:print_format=json", "-f", "null", "-"
    ], capture_output=True, text=True, check=True).stderr
    hours, minutes, seconds = map(float, re.search(
        r"Duration: (\d+):(\d+):([\d.]+)", result).groups())
    duration = hours * 3600 + minutes * 60 + seconds
    levels = json.loads(result[result.rindex("{"):result.rindex("}") + 1])
    loudness, peak = float(levels["input_i"]), float(levels["input_tp"])
    print(f"{name}: {duration:.2f}s, {loudness:.2f} LUFS, {peak:.2f} dBTP")
    if expected is not None and abs(duration - expected) > .15:
        raise ValueError(f"{name}: duration does not match captions")
    return name, loudness, peak


with ThreadPoolExecutor(max_workers=3) as workers:
    readings = list(workers.map(measure, files()))
for name, loudness, peak in readings:
    if not (-21 <= loudness <= -15 and peak <= -1):
        raise ValueError(f"{name}: review loudness or true peak")
print(f"Passed {len(readings)} files")
