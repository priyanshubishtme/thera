"""Rebuild the silent edits from licensed source clips, without networking."""
import json
from pathlib import Path
import subprocess
import sys

from imageio_ffmpeg import get_ffmpeg_exe

ROOT = Path(__file__).resolve().parents[1]
FF = get_ffmpeg_exe()
FPS = 24
BLEND = 6  # overlap frames centered on each cut

# Each shot is (spoken cue, Mixkit source key, in-point in seconds).
# Fractional cues cut inside a sentence. Never rewind or loop a source.
EDITS = {
    "stage": [
        (0, 4632, 0), (.52, 2850, 0), (1, 28328, 4.2), (1.56, 28315, 4),
        (2, 4632, 4), (2.5, 1717715178, 0), (3, 3674, 0), (3.55, 4632, 8),
        (4, 39855, 0), (4.55, 49919, 0), (5, 1717186770, 1), (5.5, 2850, 5.6)],
    "ask": [
        (0, 1817, 0), (.55, 28315, 3), (1, 50109, .2), (1.48, 3674, 6),
        (2, 28315, 7), (2.55, 28326, .2), (3, 50111, 1), (3.5, 1817, 7),
        (4, 28328, 4.3), (4.55, 4519, 9), (5, 50112, 1), (5.45, 28326, 8)],
    "overthinking": [
        (0, 41375, 2), (.52, 4915, 0), (1, 39789, .3), (1.55, 2846, 1),
        (2, 144, 2), (2.6, 40640, 0), (3, 4915, 8), (3.55, 2846, 12),
        (4, 18312, 0), (4.55, 1724199603, 0), (5, 4433, 8), (5.5, 40640, 14)],
    "exam-pressure": [
        (0, 4761, 0), (1, 21587, 2), (1.53, 39834, 0), (2, 1717186770, .5),
        (3, 50733, 1), (4, 50112, 2), (5, 49919, 2), (6, 50109, 1),
        (7, 50111, .5), (8, 21595, 8), (9, 99909, 1)],
    "left-out": [
        (0, 4519, 4), (1, 28314, 2), (2, 28330, 0), (3, 28314, 6),
        (4, 28330, 4), (5, 4520, 2), (6, 28330, 7), (7, 4519, 13),
        (8, 28314, 13), (9, 4520, 8)],
    "inner-critic": [
        (0, 1781, 0), (1, 39854, .2), (1.55, 40640, 4), (2, 41183, 0),
        (3, 42650, .1), (4, 1781, 6), (5, 39852, 1), (6, 1717715178, 2),
        (7, 2846, 6), (8, 308, 7)],
    "first-line": [
        (0, 2850, 4), (1, 1781, 3), (2, 28314, 7), (3, 1523, 1),
        (4, 10334, 1), (5, 3674, 2), (6, 1717715178, 1), (7, 4632, 4),
        (8, 41183, 1), (9, 3891, 2)],
    "request": [
        (0, 50109, .4), (1, 28326, 1), (2, 28315, 4), (3, 1817, 3),
        (4, 50109, 4.5), (5, 28319, 2), (6, 28326, 7), (7, 28319, 7),
        (8, 50111, 1), (9, 28315, 10)],
    "comparison": [
        (0, 49923, 0), (1, 144, 2), (2, 42655, 0), (3, 49923, 4),
        (4, 99909, 3), (5, 4915, 3), (6, 1717715178, 4), (7, 4519, 5),
        (8, 42655, 4)],
    "draft": [
        (0, 1781, .3), (1, 41170, 1), (1.55, 39834, 5), (2, 99909, 1),
        (3, 41183, 1), (4, 4872, 1), (5, 1717715178, 7), (6, 308, 10),
        (7, 41170, 8)],
    "conversation": [
        (0, 4809, 2), (1, 42658, .3), (2, 42642, 3), (3, 4809, 11),
        (4, 42658, 5), (5, 4547, 2), (6, 42642, 9), (7, 4809, 24)],
    "busy-day": [
        (0, 4950, 0), (1, 40640, 11), (2, 1717186770, .2), (3, 1724, 2),
        (4, 4950, 4), (5, 50112, 3), (6, 1724, 8), (7, 2846, 12)],
}


def manifest(name):
    src = (ROOT / "src/content" / name).read_text(encoding="utf8")
    return json.loads(src[src.index("{"):src.rindex("}")+1])


def timeline(slug):
    stories = manifest("storyTimeline.ts")
    if slug in stories:
        times = stories[slug]["starts"] + [stories[slug]["duration"]]
    else:
        times = manifest("lessonTiming.ts")["female"][slug]
    shots = EDITS[slug]

    def frame(cue):
        i = int(cue)
        return round((times[i] + (cue-i)*(times[i+1]-times[i]))*FPS)

    cuts = [frame(cue) for cue, _, _ in shots] + [round(times[-1]*FPS)]
    return cuts


def render(slug, directory):
    shots = EDITS[slug]
    cuts = timeline(slug)
    cmd = [FF, "-loglevel", "error", "-y", "-filter_complex_threads", "3"]
    filters = []
    previous = "[v0]"
    used = {}
    for i, (_, key, start) in enumerate(shots):
        length = cuts[i+1]-cuts[i] + (BLEND//2 if i else 0) + (BLEND//2 if i+1 < len(shots) else 0)
        assert start >= used.get(key, 0), (slug, key, "repeated footage")
        used[key] = start + length/FPS
        cmd += ["-threads", "1", "-ss", str(start), "-t", str(length/FPS + .15),
                "-i", str(directory / f"{key}.mp4")]
        filters.append(f"[{i}:v]fps={FPS},scale=960:540:force_original_aspect_ratio=increase,"
                       f"crop=960:540,setsar=1,format=yuv444p,trim=end_frame={length},"
                       f"settb=1/{FPS},setpts=N[v{i}]")
        if i:
            offset = (cuts[i]-BLEND//2)/FPS
            filters.append(f"{previous}[v{i}]xfade=duration={BLEND/FPS}:offset={offset}[c{i}]")
            previous = f"[c{i}]"
    target = ROOT / "public/films"
    filters.append(previous+"eq=saturation=0.93:contrast=1.025,format=yuv420p[out]")
    subprocess.run(cmd + ["-filter_complex", ";".join(filters), "-map", "[out]", "-an",
                          "-c:v", "libx264", "-threads", "4", "-preset", "veryfast",
                          "-crf", "22", "-g", "24", "-movflags", "+faststart",
                          str(target / (slug+".mp4"))], check=True)
    posters = {"stage": 0, "ask": 5, "first-line": 3, "conversation": 2,
               "left-out": 1, "request": 5, "draft": 4, "inner-critic": 1}
    sec = cuts[posters.get(slug, 0)]/FPS + .85
    subprocess.run([FF, "-loglevel", "error", "-y", "-ss", str(sec), "-i",
                    str(target / (slug+".mp4")), "-frames:v", "1", "-q:v", "2",
                    str(target / (slug+".jpg"))], check=True)
    print(slug, len(shots), "shots", flush=True)


def storyboard(slug):
    target = ROOT / "public/films"
    cuts = timeline(slug)
    assert 1 <= len(cuts)-1 <= 12
    # One frame per cut, away from both dissolves. The blank cells are never shown.
    selected = "+".join(f"eq(n,{(start+end)//2})" for start, end in zip(cuts, cuts[1:]))
    subprocess.run([FF, "-loglevel", "error", "-y", "-i", str(target / (slug+".mp4")),
                    "-vf", f"select='{selected}',scale=576:324,tile=3x4", "-frames:v", "1",
                    "-quality", "80", str(target / (slug+"-shots.webp"))], check=True)
    return [round(c/FPS, 4) for c in cuts[:-1]]


if __name__ == "__main__":
    if sys.argv[1] != "--stills":
        for film in sys.argv[2:] or EDITS:
            render(film, Path(sys.argv[1]))
    data = {film: storyboard(film) for film in EDITS}
    (ROOT / "src/content/filmCuts.ts").write_text(
        "// Generated by scripts/render-films.py\nexport const filmCuts: Record<string, number[]> = " +
        json.dumps(data).replace("], ", "],\n  ") + ";\n", encoding="utf8")
