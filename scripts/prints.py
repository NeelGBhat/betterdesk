"""Turns a pair of passes from scripts/sunlight.py into pictures that lie on the page: goods stay solid, shadows become clear warm ink,
plain paper becomes nothing at all. Laid over the page's paper the result is the render; laid over a headline, the shadow falls on the letters."""
import numpy as np
from PIL import Image, ImageDraw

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


def picture(folder, name, wipe=None, **k):
    """A paper shot, ready to lie on the page. wipe: the corners of a spot, as shares of the picture, where shade is left out, with anything thinner
    than a few dots. Solid goods stay."""
    _c.clear(); m = load(f"{folder}/{name}.mask.png")[..., 3]; a = matte(load(f"{folder}/{name}.png")[..., :3], m, **k)
    if wipe: h, w = m.shape; z = Image.new("L", (w, h)); ImageDraw.Draw(z).polygon([(x * w, y * h) for x, y in wipe], fill=255); a[..., 3] *= 1 - blur(np.asarray(z, float) / 255, 2) * (blur(m, 3) < .35)
    return rgba(a)


def board(folder, name, **k):
    """A paper shot of cardboard, in the colour the same cardboard has in the opening (scripts/reel.py): warmer, with deeper gaps between the sheets. The white straps and the shade stay."""
    im = picture(folder, name, **k); a = np.asarray(im, float) / 255; m = load(f"{folder}/{name}.mask.png")[..., 3:]; I = a[..., :3]; g = (I @ np.array([.2126, .7152, .0722]))[..., None]
    c = np.clip((I.max(-1) - I.min(-1) - .06) / .12, 0, 1)[..., None]  # How much of a colour it has. A strap has next to none.
    lit = np.clip(g + .55 * (g - .70) * np.clip(1.1 - g, 0, 1) + .012, 0, 1); J = np.clip(lit + (I - g) * lit / np.maximum(g, 1e-3) * 1.36, 0, 1) * np.array([1.0, .99, .965])
    return rgba(np.dstack([np.clip(I + (J - I) * c * m, 0, 1), a[..., 3]]))


def loose(folder, name):
    """Only the leaves that will leave the tree. Over the picture above they complete it."""
    full, m = load(f"{folder}/{name}.full.png")[..., :3], load(f"{folder}/{name}.loose.mask.png")[..., 3]
    near = spread(np.where(m[..., None] > .97, full, 0), 1 - (m > .97), 2)  # At a leaf's edge, take the colour from inside the leaf.
    return rgba(np.dstack([np.where(m[..., None] > .97, full, near), m]))


FLOOR = np.array([.012, .006, .004])  # What the room itself gives off, so two pictures of one stage match exactly.
ESPRESSO = np.array((41, 26, 18)) / 255


def stage(folder, name):
    """A lamp in a dark brown room. Whatever the lamp does not reach is exactly the page's espresso, and the pool of light runs out before the picture does."""
    I = load(f"{folder}/{name}.png")[..., :3]; h, w, _ = I.shape; s = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    x, y = (np.abs((np.arange(n) + .5) / n * 2 - 1) for n in (w, h)); r = (x[None] ** 3.2 + y[:, None] ** 2.6) ** (1 / 2.6)
    return rgba(1 - (1 - ESPRESSO) * (1 - np.clip(I - FLOOR, 0, 1) * s((1 - r) / .34)[..., None]))


def added(folder, name, before):
    """Only what is new on a stage: the things set down since the picture called before, with their shade. Over that picture it completes this one, to the dot."""
    A, B = (np.asarray(stage(folder, n), float) / 255 for n in (before, name)); d = np.abs(B - A).max(-1); d = np.where(blur((d > .02).astype(float), 3) > .35, 1.0, 0.0)
    return rgba(np.dstack([B, np.clip(blur(d, max(6, d.shape[1] // 160)) * 2.2, 0, 1)]))


def on_paper(folder, name, **k):
    a = np.asarray(picture(folder, name, **k), float) / 255; return a[..., :3] * a[..., 3:] + (1 - a[..., 3:]) * PAPER


def lifted(folder, name, **k):
    """Only the goods that came later, cut out clean, so the page can set them down. Their shade is a picture of its own: see settled."""
    m = load(f"{folder}/{name}.added.mask.png")[..., 3]; B = on_paper(folder, name, **k); w = (m > .98).astype(float)[..., None]
    near = blur(B * w, 2) / np.maximum(blur(w[..., 0], 2)[..., None], 1e-4)  # An edge takes its colour from the goods, or it would bring a rim of floor along.
    return rgba(np.dstack([np.where(w > 0, B, np.where(blur(w[..., 0], 2)[..., None] > .01, near, 0)), m]))


def settled(folder, name, before, **k):
    """The shade those goods bring to everything that was there before them, as a picture that lies still while they come down. The floor right under a box is black,
    but nobody sees it there: for as long as the box is on its way, its own open shade lies on that spot."""
    s = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1)); A, B = on_paper(folder, before, **k), on_paper(folder, name, **k); lie = blur(load(f"{folder}/{name}.added.mask.png")[..., 3], 1) > .02
    d = np.abs(A - B).max(-1); al = np.clip(1 - B / np.maximum(A, 1e-3), 0, 1).max(-1); al = blur(np.where(lie, 0, al) * s((al - .012) / .05) * s((d - .006) / .03), 1) * ~lie
    c = np.clip((B - (1 - al[..., None]) * A) / np.maximum(al[..., None], 1e-3), 0, 1); open_ = (al > .08) & (al < .4)
    T = np.median(B[open_], axis=0); under = np.clip(1 - T.mean() / np.maximum(A.mean(-1), 1e-3), 0, 1)  # Where another shade already lies, this one adds nothing.
    al, c = np.where(lie, under, al), np.where(lie[..., None], np.median(c[open_], axis=0), c); al = np.where(lie, blur(al, 3), al)
    return rgba(np.dstack([np.where(al[..., None] > .004, c, 0), np.where(al > .004, al, 0)]))
