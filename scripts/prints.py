"""Turns a pair of passes from scripts/sunlight.py into pictures that lie on the page: goods stay solid, shadows become clear warm ink,
plain paper becomes nothing at all. Laid over the page's paper the result is the render; laid over a headline, the shadow falls on the letters."""
import numpy as np
from PIL import Image

PAPER = np.array([255, 249, 238]) / 255  # --paper
WARM = np.array([.82, 1.0, 1.34])  # Shade on cream paper is brown, not grey.


def load(path):
    """A 16-bit PNG as floats, 0 to 1."""
    import bpy
    im = bpy.data.images.load(str(path)); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.colorspace_settings.name = "Non-Color"; im.pixels.foreach_get(a)
    bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1].astype(np.float64)


def blur(a, r):
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum()
    for ax in (0, 1):
        p = [(0, 0)] * a.ndim; p[ax] = (3 * r, 3 * r)
        a = np.apply_along_axis(lambda v: np.convolve(v, k, "valid"), ax, np.pad(a, p, "edge")) if a.size < 4e5 else fft(a, k, ax)
    return a


def fft(a, k, ax):
    n = a.shape[ax]; r = len(k) // 2; p = [(0, 0)] * a.ndim; p[ax] = (r, r); b = np.pad(a, p, "edge"); m = b.shape[ax] + len(k) - 1
    s = [1] * a.ndim; s[ax] = m // 2 + 1
    out = np.fft.irfft(np.fft.rfft(b, m, axis=ax) * np.fft.rfft(k, m).reshape(s), m, axis=ax)
    return np.take(out, range(2 * r, 2 * r + n), axis=ax)


def plain(I, mask, deg=3):
    """The colour of the empty sheet at every point: a smooth surface through the brightest bare paper, so the light may fall off across it."""
    h, w, _ = I.shape; step = max(1, w // 240); S, M = I[::step, ::step], mask[::step, ::step]
    y, x = np.mgrid[:S.shape[0], :S.shape[1]]; x, y = x / S.shape[1] * 2 - 1, y / S.shape[0] * 2 - 1
    T = np.stack([x ** i * y ** j for i in range(deg + 1) for j in range(deg + 1 - i)], -1).reshape(-1, (deg + 1) * (deg + 2) // 2)
    v = S.reshape(-1, 3); ok = M.reshape(-1) < .002; lum = v.mean(1); keep = ok & (lum > np.quantile(lum[ok], .5))
    for _ in range(12):  # Shadows are always darker than the sheet, so drop whatever lies below the surface and fit again.
        c, *_ = np.linalg.lstsq(T[keep], v[keep], rcond=None); d = (v - T @ c).mean(1); keep = ok & (d > -.004) & (d < .03)
    y, x = np.mgrid[:h, :w]; x, y = x / w * 2 - 1, y / h * 2 - 1
    return sum((c[i] * (x ** a * y ** b)[..., None] for i, (a, b) in enumerate((a, b) for a in range(deg + 1) for b in range(deg + 1 - a))), np.zeros((h, w, 3)))


def window(h, w, part=(0, 0, 1, 1), left=.17, right=.13, foot=.13, top=.05):
    """1 in the middle, 0 at the edges of the part that is used. Shade runs out before the picture does; the goods are not touched. The sun is on the right, so the
    long shadows leave on the left and get more room to end."""
    s = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1)); x, y = ((np.arange(n) + .5) / n for n in (w, h)); x, y = (x - part[0]) / (part[2] - part[0]), (y - part[1]) / (part[3] - part[1])
    return np.outer(s(y / top) * s((1 - y) / foot), s(x / left) * s((1 - x) / right))


def matte(I, mask, strength=1.0, floor=.012, knee=.075, part=(0, 0, 1, 1)):
    """strength: how much of the shadow is kept. floor: shade fainter than this is dropped. From there to the knee it comes in gently, so the
    last breath of shade on the paper runs out by itself, and no picture ends in a faint box."""
    P = plain(I, mask); r = np.clip(I / P, 0, 1); d = 1 - r.min(-1, keepdims=True); t = np.clip((d - floor) / (knee - floor), 0, 1)
    sh = (1 - (1 - r) * t * t * (3 - 2 * t) * strength * window(*mask.shape, part)[..., None]) ** WARM; a_s = np.clip((1 - sh.min(-1) - floor) / (1 - floor), 0, 1)
    J = np.where(mask[..., None] > 0, mask[..., None] * I + (1 - mask[..., None]) * np.clip(sh, 0, 1) * PAPER, np.clip(sh, 0, 1) * PAPER)
    # Edge pixels hold some goods and some paper. Take the paper's share out, then put ours in.
    m = mask[..., None]; goods = np.clip((I - (1 - m) * I_local(I, mask)) / np.maximum(m, 1e-3), 0, 1)
    J = np.where(m > .02, m * goods + (1 - m) * np.clip(sh_local(sh, mask), 0, 1) * PAPER, J)
    a = 1 - (1 - mask) * (1 - np.where(mask > .02, 1 - sh_local(sh, mask).min(-1), a_s)); a = np.clip(a, 0, 1)
    c = np.clip((J - (1 - a[..., None]) * PAPER) / np.maximum(a[..., None], 1e-3), 0, 1)
    return np.dstack([np.where(a[..., None] > 0, c, 0), a])


def spread(v, mask, r=3):
    """Values of nearby bare paper, carried under the edge of the goods."""
    w = (mask < .02).astype(float); s = v * w[..., None]; n = w.copy()
    for _ in range(r):
        for ax in (0, 1): s = s + np.roll(s, 1, ax) + np.roll(s, -1, ax); n = n + np.roll(n, 1, ax) + np.roll(n, -1, ax)
    return np.where(n[..., None] > 0, s / np.maximum(n[..., None], 1e-9), v)


_c = {}
def I_local(I, mask): return _c.setdefault(("i", id(I)), spread(I, mask))
def sh_local(sh, mask): return _c.setdefault(("s", id(sh)), spread(np.clip(sh, 0, 1), mask))


def rgba(a): return Image.fromarray(np.round(np.clip(a, 0, 1) * 255).astype("uint8"), "RGBA" if a.shape[-1] == 4 else "RGB")


def picture(folder, name, **k):
    """A paper shot, ready to lie on the page."""
    _c.clear(); return rgba(matte(load(f"{folder}/{name}.png")[..., :3], load(f"{folder}/{name}.mask.png")[..., 3], **k))


def loose(folder, name):
    """Only the leaves that will leave the tree. Over the picture above they complete it."""
    full, m = load(f"{folder}/{name}.full.png")[..., :3], load(f"{folder}/{name}.loose.mask.png")[..., 3]
    near = spread(np.where(m[..., None] > .97, full, 0), 1 - (m > .97), 2)  # At a leaf's edge, take the colour from inside the leaf.
    return rgba(np.dstack([np.where(m[..., None] > .97, full, near), m]))


FLOOR = np.array([.012, .006, .004])  # What the room itself gives off, so two pictures of one stage match exactly.
ESPRESSO, BROWN, PALE, GOLD = (np.array(c) / 255 for c in ((41, 26, 18), (96, 62, 30), (241, 217, 171), (255, 195, 77)))


def stage(folder, name):
    """A lamp in a dark brown room. Whatever the lamp does not reach is exactly the page's espresso, and the pool of light runs out before the picture does."""
    I = load(f"{folder}/{name}.png")[..., :3]; h, w, _ = I.shape; s = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    x, y = (np.abs((np.arange(n) + .5) / n * 2 - 1) for n in (w, h)); r = (x[None] ** 3.2 + y[:, None] ** 2.6) ** (1 / 2.6)
    return rgba(1 - (1 - ESPRESSO) * (1 - np.clip(I - FLOOR, 0, 1) * s((1 - r) / .34)[..., None]))


def added(folder, name, before):
    """Only what is new on a stage: the things set down since the picture called before, with their shade. Over that picture it completes this one, to the dot."""
    A, B = (np.asarray(stage(folder, n), float) / 255 for n in (before, name)); d = np.abs(B - A).max(-1); d = np.where(blur((d > .02).astype(float), 3) > .35, 1.0, 0.0)
    return rgba(np.dstack([B, np.clip(blur(d, max(6, d.shape[1] // 160)) * 2.2, 0, 1)]))


def two_inks(folder, name, foot=.16):
    """The nursery in two inks: brown over espresso paper, then pale gold for whatever the evening sun touches. Distance thins the ink toward the
    glow at the horizon, and the glow runs out into plain ground above, so the picture has no top edge."""
    s = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    I, d = load(f"{folder}/{name}.png"), load(f"{folder}/{name}.depth.png"); a = I[..., 3]; h, w = a.shape; lum = (I[..., :3] * (.42, .46, .12)).sum(-1)
    lo, hi = np.quantile(lum[a > .9], (.03, .99)); t = np.clip((lum - lo) / (hi - lo), 0, 1) ** .9 * .96
    far = np.where(d[..., 3] > .01, d[..., 0] / np.maximum(d[..., 3], .01), 1); k = np.clip(far, 0, 1) ** .8 * .80
    y = (np.arange(h) + .5) / h; hz = np.argmax((a > .98).mean(1) > .95) / h; x = (np.arange(w) + .5) / w
    up = np.clip((hz - y) / hz, 0, 1)[:, None]; side = .80 + .20 * np.exp(-((x - .78) / .42) ** 2)[None]
    glow = np.exp(-up * 3.1) * (1 - s(up)) * side * .70  # The sky, strongest behind the tree and gone at the top.
    t = (t * (1 - k) + .66 * side * k) * a + glow * (1 - a); t *= s((1 - y) / foot)[:, None]
    t += np.random.default_rng(1).normal(0, .006, t.shape) * (t > .01)  # Enough grain that the glow never shows steps.
    q = np.array([0, .30, .72, 1]); ink = np.array([ESPRESSO, BROWN * .94, (PALE * .55 + GOLD * .45) * .86, PALE * .6 + GOLD * .4])
    return rgba(np.stack([np.interp(t, q, ink[:, i]) for i in range(3)], -1))
