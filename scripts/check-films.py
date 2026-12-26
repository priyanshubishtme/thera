"""Decode delivered MP4s and detect missing, frozen or repeated shots."""
import runpy
import subprocess
from pathlib import Path

from imageio_ffmpeg import get_ffmpeg_exe

root = Path(__file__).resolve().parents[1]
film = runpy.run_path(str(root / "scripts/render-films.py"))
total = 0
for name in film["EDITS"]:
    path = root / "public/films" / (name + ".mp4")
    data = subprocess.check_output([
        get_ffmpeg_exe(), "-v", "error", "-xerror", "-threads", "3", "-i", str(path),
        "-vf", "scale=80:45", "-pix_fmt", "gray", "-f", "rawvideo", "-"
    ])
    frames = [data[i:i+3600] for i in range(0, len(data), 3600)]
    cuts = film["timeline"](name)
    if abs(len(frames)-cuts[-1]) > 1:
        raise ValueError(f"{name} duration disagrees with narration")
    centers = set()
    for start, end in zip(cuts, cuts[1:]):
        center = frames[(start+end)//2]
        if center in centers or len(set(frames[start+4:end-4])) < 5:
            raise ValueError(f"Check {name} at frame {start} for static or duplicate footage")
        centers.add(center)
    total += len(centers)
    print(name, len(frames), "frames,", len(centers), "shots")
print("Verified", total, "shots")
