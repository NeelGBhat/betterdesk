"""Turns the frames from scripts/bench.py into web files: python scripts/reel.py <folder with the PNGs> <wide|phone>
Writes public/film/<kind>.<hash>.bin and lib/film/reel.ts."""
import hashlib, io, re, struct, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
import prints

ROOT = Path(__file__).resolve().parent.parent


LUM = np.array([.2126, .7152, .0722])


def grade(I):
    """Morning: the lit wall goes up to warm cream and the shade gets a little deeper, without turning orange."""
    I = np.clip(I, 0, 1); g = (I @ LUM)[..., None]; I = I * (np.clip(g - 1.36 * g * (1 - g) * np.clip(.86 - g, 0, 1), 0, 1) / np.maximum(g, 1e-4))
    g = (I @ LUM)[..., None]; I = np.clip(g + (I - g) * 1.13, 0, 1) * np.array([1.078, 1.056, 1.022]); return np.where(I > .9, .9 + .1 * np.tanh((I - .9) / .1), I)


def frame(folder, name):
    return Image.fromarray(np.round(np.clip(grade(prints.load(f"{folder}/{name}.png")[..., :3]), 0, 1) * 255).astype("uint8"))


def printed(folder, name):
    """The first picture has the email on its paper already. scripts/email.png is the page's own email (scripts/email.cjs), ink on clear, laid on the sheet where the camera sees it. The four of the day carry papers of their own (scripts/sheets.cjs)."""
    import bench
    im = frame(folder, name); w, h = im.size; s = bench.SHOTS[name.split("-")[0]]; ink = Image.open(ROOT / f"scripts/{'email_phone' if name.startswith('phone') else name.replace('-', '_') if name.startswith('day') else 'email'}.png").convert("RGBA"); a, b = ink.size; c = bench.corners(s, w, h)
    A, B = [], []
    for (x, y), (u, v) in zip(c, ((0, 0), (a, 0), (a, b), (0, b))): A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]; B += [u, v]
    big = ink.resize((a // 2, b // 2), Image.Resampling.LANCZOS) if a > 1200 else ink; k = big.width / a; q = np.linalg.solve(np.array(A), np.array(B)); q[:6] *= k
    m = Image.new("RGBA", (w * 3, h * 3)); q3 = q.copy(); q3[[0, 1, 3, 4, 6, 7]] /= 3; m = big.transform((w * 3, h * 3), Image.Transform.PERSPECTIVE, q3.tolist(), Image.Resampling.BICUBIC).resize((w, h), Image.Resampling.LANCZOS)
    p, i = np.asarray(im, float) / 255, np.asarray(m, float) / 255; al = i[..., 3:]; return Image.fromarray(np.round(p * (1 - al + al * i[..., :3]) * 255).astype("uint8"))


def bytes_(im, kind, q, **k):
    b = io.BytesIO(); im.save(b, kind, quality=q, **k); return b.getvalue()


def one(job):
    folder, name = job; return bytes_(frame(folder, name), "AVIF", 46, speed=4)


def main():
    folder, kind = Path(sys.argv[1]), sys.argv[2]; names = sorted(f.stem for f in folder.glob(f"{kind}-???.png")); n = len(names)
    with ProcessPoolExecutor(4) as pool: files = list(pool.map(one, [(folder, x) for x in names], chunksize=2))
    # Every twelfth frame first, then the ones between them: whoever scrolls before all of it is here already sees the whole order, in bigger steps.
    order = [i for step in (12, 6, 3, 1) for i in range(0, n, step)]; order = list(dict.fromkeys([0, n - 1, *order])); head = struct.pack("<I", n) + b"".join(struct.pack("<II", i, len(files[i])) for i in order)
    data = head + b"".join(files[i] for i in order); im = Image.open(io.BytesIO(files[0])); OUT = ROOT / "public/film"; OUT.mkdir(exist_ok=True)
    for old in OUT.glob(f"{kind}.*.bin"): old.unlink()
    name = f"{kind}.{hashlib.sha256(data).hexdigest()[:10]}.bin"; (OUT / name).write_bytes(data)
    rows = dict(re.findall(r"^  (wide|phone): (\{.*\}),$", (ROOT / "lib/film/reel.ts").read_text(), re.M)) if (ROOT / "lib/film/reel.ts").exists() else {}
    rows[kind] = f'{{ src: "/film/{name}", frames: {n}, width: {im.width}, height: {im.height} }}'
    (ROOT / "lib/film/reel.ts").write_text("// Written by scripts/reel.py. One file holds every frame of a film: how many, then the number and length of each, then the frames.\nexport type Reel = { src: string; frames: number; width: number; height: number };\n\nexport const REELS = {\n" + "".join(f"  {k}: {rows[k]},\n" for k in ("wide", "phone") if k in rows) + "} satisfies Record<string, Reel>;\n")
    print(name, n, "frames", len(data) // 1024, "KB")


if __name__ == "__main__":
    main()
