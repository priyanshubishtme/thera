"""Decode all complete tracks and check length against the caption timeline."""
import json
import re
import subprocess
from pathlib import Path
import imageio_ffmpeg
root = Path(__file__).resolve().parent.parent
source = (root / "src/content/storyTimeline.ts").read_text()
timelines = json.loads(source[source.index("{"):source.rindex("}") + 1])
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
for voice in ("male", "female"):
    for path, timeline in timelines.items():
        filename = root / f"public/audio/{voice}/{path}-complete.mp3"
        decoded = subprocess.run([ffmpeg, "-hide_banner", "-i", str(filename),
            "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True)
        if decoded.returncode:
            raise RuntimeError(decoded.stderr)
        match = re.search(r"Duration: (\d+):(\d+):([\d.]+)", decoded.stderr)
        h, m, s = map(float, match.groups())
        duration = h * 3600 + m * 60 + s
        if abs(duration - timeline["duration"]) > .15:
            raise RuntimeError(f"{filename.name}: duration does not match captions")
        peak = re.search(r"max_volume: ([-\d.]+) dB", decoded.stderr).group(1)
        print(f"{voice}/{path}: decoded OK; {duration:.2f}s; peak {peak} dBFS")
