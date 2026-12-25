"""Turns finished studio pictures into web files: python scripts/shots.py <folder with the PNGs>
Writes public/photos/<name>-<width>.<hash>.avif|webp and lib/photos.ts. Needs numpy and Pillow with AVIF. Pictures on black lose their
transparency and fade out at the bottom, so they have no edge on a black tile."""
import hashlib, io, re, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

SRC, ROOT = Path(sys.argv[1]), Path(__file__).resolve().parent.parent
OUT = ROOT / "public/photos"
BLACK = {"lineup": (780, 1180, 1600, 2400), "phone": (420, 780, 1040), "lav12": (420, 760, 1040), "box6": (420, 760, 1040), "fes20": (420, 760, 1040),
         "maples": (420, 760, 1200), "purple": (760, 1280, 2200), "solo": (760, 1280, 2200)}
CLEAR = {"pot15": (200, 400), "box24": (200, 400), "cartons": (420, 840, 1200), "range": (760, 1280, 2200)}
CROP = {"pot15": (.22, .20, .78, .76), "box24": (.16, .22, .84, .90), "cartons": (.14, .12, .88, .90), "range": (0, .10, 1, .98), "solo": (0, .02, 1, .97), "purple": (0, .12, 1, 1)}


def fade(im, part=0.2):
    h, w = im.height, im.width
    ramp = Image.linear_gradient("L").rotate(180).resize((w, max(1, round(h * part))), Image.Resampling.BICUBIC).point(lambda v: round(255 * max(0, (v - 6) / 249) ** 1.5))
    mask = Image.new("L", (w, h), 255); mask.paste(ramp, (0, h - ramp.height))
    return Image.composite(im, Image.new("RGB", im.size), mask)


def feather(im):
    """Lets the soft shadow of a light picture run out in an oval well before the edge. The goods themselves stay solid."""
    a = np.asarray(im.getchannel("A"), float) / 255; h, w = a.shape; ys, xs = np.nonzero(a > .97)
    cx, cy = (xs.min() + xs.max()) / 2, ys.max() - (ys.max() - ys.min()) * .22
    y, x = np.mgrid[:h, :w]; d = np.hypot((x - cx) / min(cx, w - cx), (y - cy) / np.where(y > cy, h - cy, cy)); f = np.clip((1 - d) / .55, 0, 1); f = f * f * (3 - 2 * f)
    im = im.copy(); im.putalpha(Image.fromarray(np.round(255 * np.maximum(np.where(a > .97, a, 0), a * f)).astype("uint8"))); return im


def save(im, name, w, kind, q):
    b = io.BytesIO(); small = im if im.width == w else im.resize((w, round(im.height * w / im.width)), Image.Resampling.LANCZOS)
    small.save(b, kind, quality=q, **({"speed": 4, "subsampling": "4:4:4"} if kind == "AVIF" else {"method": 6}))
    f = f"{name}-{w}.{hashlib.sha256(b.getvalue()).hexdigest()[:8]}.{kind.lower()}"
    (OUT / f).write_bytes(b.getvalue()); return f"/photos/{f} {w}w", len(b.getvalue())


old = (ROOT / "lib/photos.ts").read_text()
rows = [re.search(r'  "neel-bhat": \{.*?\n  \},\n', old, re.S).group(0)]
keep = set(re.findall(r"/photos/(neel-bhat[^\s\"]+)", rows[0]))


def shot(job):
    name, widths = job
    im = Image.open(SRC / f"{name}.png")
    if im.mode != "RGBA": im = im.convert("RGBA")
    if name in CROP: im = im.crop(tuple(round(c * s) for c, s in zip(CROP[name], (im.width, im.height) * 2)))
    if name in BLACK:
        flat = Image.new("RGBA", im.size, (0, 0, 0, 255)); flat.alpha_composite(im); im = flat.convert("RGB")
        if name != "solo": im = fade(im)
    else: im = feather(im)
    widths = sorted({min(w, im.width) for w in widths})
    a = [save(im, name, w, "AVIF", 62 if w > 1000 else 66) for w in widths]; b = [save(im, name, w, "WEBP", 82) for w in widths]
    print(f"{name:8} {im.width}x{im.height}  avif " + " ".join(f"{w}:{n // 1024}k" for w, (_, n) in zip(widths, a)))
    return {x[0].split(" ")[0].split("/")[-1] for x in a + b}, f'  "{name}": {{\n    avif: "{", ".join(x[0] for x in a)}",\n    webp: "{", ".join(x[0] for x in b)}",\n    src: "{b[len(b) // 2][0].split(" ")[0]}", width: {im.width}, height: {im.height},\n  }},\n'


with ThreadPoolExecutor(4) as pool:
    for files, row in pool.map(shot, {**BLACK, **CLEAR}.items()):
        keep |= files; rows.append(row)
for f in OUT.iterdir():
    if f.name not in keep: f.unlink()
(ROOT / "lib/photos.ts").write_text("""// Every picture on the site, by name and width. File names carry a content hash, so they can be cached for good.
// The product pictures are our own: modelled and lit in scripts/studio.py, prepared by scripts/shots.py.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
""" + "".join(sorted(rows)) + "} satisfies Record<string, Crop>;\n")
