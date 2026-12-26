"""Turns the passes from scripts/sunlight.py into web files: python scripts/shots.py <folder with the PNGs> [names]
With names, only those pictures are made again and the rest stay as they are.
Writes public/photos/<name>-<width>.<hash>.avif|webp, lib/photos.ts and lib/leaves/cast.*.ts. Needs bpy, numpy and Pillow with AVIF."""
import hashlib, io, json, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
import prints, reel, studio as st

SRC, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
OUT = ROOT / "public/photos"
# name: (how it is printed, web widths, which part of the render is used: left, top, right, bottom)
ALL = (0, 0, 1, 1)
TAIL = ((.025, .192), (.218, .192), (.218, .198), (.143, .258), (.108, .284), (.075, .279), (.025, .279))
SHOTS = {
    "hero": (prints.picture, (1024, 1440, 1920, 2400), ALL), "hero_loose": (prints.loose, (1024, 1440, 1920, 2400), ALL),
    "hero_phone": (prints.picture, (480, 780, 1170, 1600), ALL), "hero_phone_loose": (prints.loose, (480, 780, 1170, 1600), ALL),
    "lav12": (prints.picture, (420, 760, 1280), (0, .10, 1, .84)), "shrubs": (prints.picture, (420, 760, 1280), (0, .06, 1, .89)), "both": (prints.picture, (420, 760, 1280), (0, .09, 1, .94)),
    "pot15": (prints.picture, (120, 240, 400), (.11, .09, .89, .87)), "box24": (prints.picture, (120, 240, 400), (.11, .15, .89, .93)),
    "cartons": (prints.board, (420, 840, 1280), (0, .04, 1, .92)), "range": (prints.picture, (760, 1280, 2200), ALL),
    "eight": (prints.stage, (760, 1280, 2200), ALL), "ten": (lambda f, n: prints.added(f, n, "eight"), (420, 760, 1280), (.50, .30, 1, .86)),
    "eight_phone": (prints.stage, (480, 780, 1170), ALL), "ten_phone": (lambda f, n: prints.added(f, n, "eight_phone"), (360, 600, 900), (.22, .48, .94, .84)),
    "glove": (prints.picture, (120, 240, 400), (.07, .14, .80, .87)), "desk": (prints.board, (480, 840, 1400), (0, .02, .92, .98)),
    # The opening: its first frame, sharper than the film and with the email on its paper (scripts/bench.py, scripts/reel.py).
    "bench": (lambda f, n: reel.printed(f, "wide-000"), (1024, 1600, 2400), ALL), "bench_phone": (lambda f, n: reel.printed(f, "phone-000"), (480, 780, 1200), ALL),
    # The clipboard on that bench at four times of the day, each with its own paper (scripts/sheets.cjs).
    **{f"day_{h}": (lambda f, n: reel.printed(f, n.replace("_", "-")), (480, 840, 1400), ALL) for h in ("early", "late", "after", "evening")},
    "pair": (prints.board, (480, 840, 1200), ALL), "stock": (prints.board, (480, 840, 1500), ALL), "stock_two": (prints.board, (480, 840, 1500), ALL),
    "binder": (prints.picture, (140, 280, 420), ALL), "loop": (prints.picture, (160, 320, 480), ALL),
    "reels": (prints.picture, (480, 840, 1600), (0, .16, 1, .86)), "shelf": (prints.picture, (480, 840, 1100), (0, .20, 1, .78)),
    "dusk": (prints.stage, (1024, 1600, 2400), ALL), "dusk_phone": (prints.stage, (480, 780, 1170), ALL),
}


def save(im, name, w, kind, q):
    b = io.BytesIO(); small = im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.Resampling.LANCZOS)
    small.save(b, kind, quality=q, **({"speed": 2, "subsampling": "4:4:4"} if kind == "AVIF" else {"method": 6}))
    f = f"{name}-{w}.{hashlib.sha256(b.getvalue()).hexdigest()[:8]}.{kind.lower()}"
    (OUT / f).write_bytes(b.getvalue()); return f"/photos/{f} {w}w", len(b.getvalue())


def files(name, widths, im):
    widths = sorted({min(w, im.width) for w in widths})
    # The small sizes are drawn on phones with two or three dots to a pixel, where a third less weight cannot be seen.
    a = [save(im, name, w, "AVIF", 58 if w > 1200 else 52) for w in widths]; b = [save(im, name, w, "WEBP", 80) for w in widths]
    print(f"{name:16} {im.width}x{im.height} {im.mode:4} avif " + " ".join(f"{w}:{n // 1024}k" for w, (_, n) in zip(widths, a)), flush=True)
    return {x[0].split(" ")[0].split("/")[-1] for x in a + b}, f'  "{name}": {{\n    avif: "{", ".join(x[0] for x in a)}",\n    webp: "{", ".join(x[0] for x in b)}",\n    src: "{b[len(b) // 2][0].split(" ")[0]}", width: {im.width}, height: {im.height},\n  }},\n'


def cast(name, to):
    """Where every loose leaf hangs, how it is turned, and its colour as it was printed, for the script that lets it go."""
    c = json.loads((SRC / f"{name}.cast.json").read_text()); num = lambda v, n: [round(x, n) for x in v]
    im = np.asarray(prints.loose(SRC, name), float) / 255; h, w, _ = im.shape; view = np.array(c["view"]).reshape(4, 4).T; tpl = st.maple_leaf()[0]
    for l in c["leaves"]:
        q = np.c_[tpl * .7, np.ones(len(tpl))] @ np.array(l["m"]).reshape(3, 4).T; q = np.c_[q, np.ones(len(q))] @ view.T; x, y = (q[:, 0] / q[:, 3] + 1) / 2 * w, (1 - q[:, 1] / q[:, 3]) / 2 * h
        v = im[np.clip(y.astype(int), 0, h - 1), np.clip(x.astype(int), 0, w - 1)]; v = v[v[:, 3] > .9]; mid = np.median(v[:, :3], 0) if len(v) > 4 else np.zeros(3)
        l["rgb"] = (mid if mid[0] > .3 else np.array([.72, .16, .07])).tolist()  # Too few dots to measure, or a leaf in full shade: the usual red.
    rows = ",\n".join("  " + json.dumps([l["c"], *num(l["m"], 4), *num(l["rgb"], 3)], separators=(",", ":")) for l in c["leaves"])
    (ROOT / f"lib/leaves/cast.{to}.ts").write_text(f"""// Written by scripts/shots.py from the render of the opening. Do not edit by hand.
import type {{ Cast }} from "./flight";

export const cast: Cast = {{
  ratio: {c["ratio"]},
  view: {json.dumps(num(c["view"], 5), separators=(",", ":"))},
  eye: {json.dumps(num(c["eye"], 4))},
  sun: {json.dumps(num(c["sun"], 4))},
  // Per leaf: its tip, its place and turn (three rows of four), its colour.
  leaves: [
{rows},
  ],
}};
"""); print(f"cast.{to}: {len(c['leaves'])} leaves")


if __name__ == "__main__":
    old = (ROOT / "lib/photos.ts").read_text(); only = sys.argv[2:]
    rows = [r for r, n in ((m.group(0), m.group(1)) for m in re.finditer(r'  "([\w-]+)": \{.*?\n  \},\n', old, re.S)) if n == "neel-bhat" or (only and n in SHOTS and n not in only)]; keep = set(re.findall(r"/photos/([^\s\"]+)", "".join(rows)))
    jobs = []
    for name, (how, widths, part) in ((n, s) for n, s in SHOTS.items() if not only or n in only):  # Blender reads the files, one at a time.
        im = how(SRC, name.removesuffix("_loose"), **({"part": part} if how in (prints.picture, prints.board) else {})); jobs.append((name, widths, im.crop(tuple(round(c * s) for c, s in zip(part, im.size * 2))) if part != ALL else im))
    with ThreadPoolExecutor(3) as pool:
        for f, row in pool.map(lambda j: files(*j), jobs): keep |= f; rows.append(row)
    for f in [f for f in OUT.iterdir()]:
        if f.name not in keep: f.unlink()
    (ROOT / "lib/photos.ts").write_text("""// Every picture on the site, by name and width. File names carry a content hash, so they can be cached for good.
// The product pictures are our own: modelled and lit in scripts/sunlight.py, printed by scripts/prints.py, prepared by scripts/shots.py.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
""" + "".join(sorted(rows)) + "} satisfies Record<string, Crop>;\n")
    (ROOT / "lib/leaves").mkdir(exist_ok=True)
    for name, to in (("hero", "wide"), ("hero_phone", "phone")):
        if not only or name in only: cast(name, to)
