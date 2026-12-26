"""Morning light. The same goods as studio.py, standing on a sheet of warm paper in low sun: python scripts/sunlight.py <shot> <folder> [width] [samples]
Two passes: <shot>.png is the scene on paper, <shot>.mask.png is the goods alone. scripts/prints.py turns the pair into a picture that is
clear wherever the paper is plain, so it lies on the page, and over the words, without an edge."""
import json, math, sys
from pathlib import Path
import numpy as np
import bpy
from mathutils import Vector
sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio as st
from studio import carton, crate, boxwood, camera, fescue, gloves, lavender, maple, mesh, mat, pick, pot, roll, rows, slip, tree_on


def paper(wall=None, bend=.5):
    """One sheet of uncoated stock. With a wall it curves up behind the goods."""
    m = mat("paper", (.80, .745, .66), .93, **{"Specular IOR Level": .12})[0]
    prof = [(-14, 0)]
    if wall is None: prof.append((40, 0))
    else:
        prof += [(wall - bend + bend * math.sin(a), bend - bend * math.cos(a)) for a in np.linspace(0, math.pi / 2, 24)] + [(wall, 14)]
    v = [(x, y, z) for y, z in prof for x in (-30, 30)]; f = [[2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2] for i in range(len(prof) - 1)]
    o = mesh("paper", v, f, m, True); return o


def sun(az, el, power=5.0, angle=1.6, color=(1, .93, .80)):
    """az: degrees from the camera's side of the scene towards the right. 90 is straight from the right, more than 90 is from behind."""
    l = bpy.data.lights.new("sun", "SUN"); l.energy, l.angle, l.color = power, math.radians(angle), color
    o = bpy.data.objects.new("sun", l); bpy.context.collection.objects.link(o)
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler(); return o


def sky(v=.55, c=(1, .955, .87)):
    w = bpy.data.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (v * c[0], v * c[1], v * c[2], 1)


def autumn(obs):
    """Fuller reds: a third of the leaves lean to burgundy, a few to vermilion. The leaves themselves stay where the seed put them."""
    o = next(o for o in obs if o.name.startswith("leaves")); a = o.data.color_attributes["Col"].data; n = len(a); c = np.empty(n * 4, np.float32); a.foreach_get("color", c); c = c.reshape(-1, 4)
    k = len(st.maple_leaf()[0]); r = np.random.default_rng(5); t = r.random(n // k); g = np.clip((c[::k, 0] - .22) / .6, 0, 1)
    base = np.where(t[:, None] < .30, (.25, .014, .022), np.where(t[:, None] > .86, (.86, .150, .030), (.58, .040, .022))); base = base * (.62 + .62 * g[:, None])
    c[:, :3] = np.repeat(base, k, 0); a.foreach_set("color", c.astype(np.float32).ravel()); return obs


def tree(h=1.24, spread=1.0, n=12000, seed=12, z=.44): return tree_on(autumn(maple(h, spread, n, seed)), z)


def loosen(ratio, tips, keep_clear=.8):
    """Takes a few exposed leaves off the ends of branches. tips: (across, down, how many) in shares of the picture, from its top left.
    The tree keeps the rest. Returns the loose leaves as their own object, and where each one hangs."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = 1000, round(1000 / ratio); bpy.context.view_layer.update()
    o = next(o for o in bpy.data.objects if o.name.startswith("leaves")); W = np.array(o.matrix_world); tpl, tri = st.maple_leaf(); k, m = len(tpl), len(tri)
    co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", co); v = np.c_[co.reshape(-1, 3), np.ones(len(co) // 3)] @ W.T; v = v[:, :3].reshape(-1, k, 3); n = len(v)
    col = np.empty(n * k * 4, np.float32); o.data.color_attributes["Col"].data.foreach_get("color", col); col = col.reshape(n, k, 4)[:, 0, :3]
    cam = sc.camera; mid = v.mean(1); at = np.array([world_to_camera_view(sc, cam, Vector(q))[:2] for q in mid]); at[:, 1] = 1 - at[:, 1]; deps = bpy.context.evaluated_depsgraph_get(); eye = cam.matrix_world.translation

    def seen(i):
        """How much of a leaf the camera can see."""
        hits = 0; pts = [v[i][[0, a, b]].mean(0) for _, a, b in tri[::5]]
        for q in pts:
            d = Vector(q) - eye; ok, _, _, face, ob, _ = sc.ray_cast(deps, eye, d.normalized(), distance=d.length + .02); hits += bool(ok and ob.name.startswith("leaves") and face // m == i)
        return hits / len(pts)

    pick_, used = [], set()
    for c, (x, y, want) in enumerate(tips):
        d = np.hypot(at[:, 0] - x, (at[:, 1] - y) / ratio); got = 0
        for i in np.argsort(d)[:900]:
            if got == want: break
            if i not in used and seen(int(i)) >= keep_clear: used.add(i); pick_.append((c, int(i))); got += 1
    T = np.c_[tpl, np.ones(k)]; cast = []
    for c, i in pick_:
        A = np.linalg.lstsq(T, v[i], rcond=None)[0].T  # 3 x 4: the leaf drawing to its place in the scene.
        cast.append(dict(c=c, m=np.round(A, 5).ravel().tolist(), rgb=np.round(col[i], 4).tolist()))
    f = np.empty(len(o.data.polygons) * 3, np.int32); o.data.polygons.foreach_get("vertices", f); f = f.reshape(-1, 3); gone = np.zeros(n, bool); gone[[i for _, i in pick_]] = True
    mt = o.data.materials[0]; flat = v.reshape(-1, 3); cs = np.repeat(col, k, 0)
    for name, sel in (("leaves", ~gone), ("loose", gone)):
        idx = np.repeat(sel, k); new = np.cumsum(idx) - 1; mesh(name, flat[idx], new[f[np.repeat(sel, m)]], mt, False, cs[idx])
    bpy.data.objects.remove(o); return cast


def goods(at=(.98, .22), turn=.22):
    pick(carton(), (-1.36, .10, 0), .50); pick(pot(.175, .175) + lavender(.125, .16), (-.94, -.16, 0)); pick(pot(.24, .235) + fescue(.18, .215), (-.52, .08, 0))
    pick(pot(.28, .27) + boxwood(.175, .41), (-.08, -.12, 0)); pick(crate() + tree(), (*at, 0), turn)
    pick(gloves(False), (1.60, -.24, 0), .30); pick(gloves(False), (1.605, -.235, .1285), .16); pick(gloves(), (1.89, -.06, 0), -.30)


def hero():
    """The opening. The sheet curves up behind the goods, so the tree's shadow climbs the paper towards the words."""
    paper(1.0, .5); sun(52, 13); sky(.44); goods(); camera((.16, -7.2, 1.35), (.16, 0, .985), 68)
    MARKS.update(lavender=(-.94, -.16 - .09, 0), maple=(.98, -.02, 0)); return loosen(1.6, [(.430, .445, 9), (.462, .600, 9), (.905, .615, 7), (.600, .540, 4), (.742, .360, 3)])


def hero_phone():
    """The same morning on a narrow screen: the tree, its crate and two pots, with nothing beside the crate that could be mistaken for it."""
    paper(1.0, .5); sun(46, 15); sky(.44); pick(crate() + tree(), (.13, .20, 0), .22)
    pick(pot(.175, .175) + lavender(.125, .16), (-.60, -.42, 0), 0, 1.12); pick(pot(.28, .27) + boxwood(.175, .41), (.80, -.36, 0), 0, .86); camera((.04, -7.2, 1.45), (.04, 0, .80), 112)
    MARKS.update(lavender=(-.60, -.52, 0), maple=(.13, -.05, 0)); return loosen(1.0, [(.17, .50, 4), (.36, .42, 3), (.66, .46, 4), (.84, .53, 4), (.95, .45, 1)])


def small(az=50, el=27): paper(); sun(az, el, 4.6); sky(.50)


def lav12(): small(); rows(lambda: pot(.165, .17) + lavender(.12, .155), 6, 12, .235, .34); camera((0, -4.6, 1.75), (-.06, 0, .15), 92)
def shrubs():
    """The next two lines of the same order, together."""
    small(); rows(lambda: pot(.28, .27) + boxwood(.175, .41), 3, 6, .43, .50); shift(-.80, .05); rows(lambda: pot(.165, .17) + fescue(.125, .155, 1500), 5, 20, .235, .25); shift(.62, -.06); camera((-.14, -6.4, 2.2), (-.14, 0, .20), 78)
def shift(x, y):
    """Moves whatever has been set down since the last time."""
    for o in bpy.data.objects:
        if o.type == "EMPTY" and "set" not in o: o.location.x += x; o.location.y += y; o["set"] = 1
def both():
    """The question: two trees on the list, and either could be the big one."""
    paper(2.6, 1.2); sun(48, 20, 4.8); sky(.46); pick(pot(.43, .40) + tree(.70, .95, 4600, 9, .35), (-.62, -.16, 0)); pick(crate() + tree(1.02, 1.0, 9000), (.50, .12, 0), .28); camera((-.12, -7.4, 1.5), (-.12, 0, .60), 82)
def pot15(): small(40, 32); pick(pot(.43, .40), (0, 0, 0)); camera((0, -3.1, 1.0), (-.04, 0, .18), 110)
def box24(): small(40, 32); pick(crate(), (0, 0, 0), .5); camera((0, -3.7, 1.2), (-.06, 0, .215), 97)
def bundle(seed):
    """Twenty-five boxes, folded flat, in one strap."""
    r = np.random.default_rng(seed); c = st.cardboard(); band = mat("band", (.70, .66, .58), .35)[0]; h = 25 * .0067; obs = []
    for i in range(25):
        o = st.box("flat", (.600 + r.normal(0, .0012), .50, .0054), (r.normal(0, .0016), r.normal(0, .0014), (i + .5) * .0067), c, .0011, (0, 0, r.normal(0, .003)), 2); obs.append(o)
    for x in (-.15, .15): obs += [st.box("band", (.013, .508, .0008), (x, 0, h + .0010), band, .0002), st.box("band", (.013, .0008, h), (x, -.2545, h / 2), band, .0002)]
    return obs


def cartons():
    """300 boxes: twelve bundles of twenty-five, and one folded up to show what they are. Every one of the 300 is really there."""
    paper(1.4, .7); sun(54, 19, 4.8); sky(.46); r = np.random.default_rng(4)
    for i in range(12): pick(bundle(i), (-.10 + (i % 3) * .66 + r.normal(0, .008), .18 + r.normal(0, .010), i // 3 * .1705), r.normal(0, .016))
    pick(carton(), (-.86, -.18, 0), .52); camera((-.35, -7.0, 2.3), (.24, 0, .27), 84)


def range_():
    """Four containers, smallest first, for the nursery page."""
    paper(1.0, .5); sun(52, 13); sky(.44); pick(pot(.165, .17) + lavender(.12, .155), (-1.30, -.14, 0)); pick(pot(.28, .27) + boxwood(.175, .41), (-.86, .0, 0)); pick(pot(.43, .40) + tree(.70, .95, 4600, 9, .35), (-.18, .02, 0)); pick(crate() + tree(1.06, 1.0, 9000), (.86, .14, 0), .22)
    camera((-.05, -7.6, 1.2), (-.05, 0, .72), 72)


def more(phone, two):
    """Yesterday eight boxes of gloves, today ten: a neat stack of eight, and two set down beside it, in one narrow beam on a dark brown stage.
    Drawn twice, with the two and without, so the page can set them down."""
    paper(.62, .30); bpy.data.materials["paper"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.085, .040, .018, 1); sky(.05, (1, .8, .62)); r = np.random.default_rng(3)
    for i in range(8): pick(gloves(False), ((i % 4 - 1.5) * .240 - (.34 if not phone else .16) + r.normal(0, .0012), .10 + r.normal(0, .003), i // 4 * .1285), r.normal(0, .010))
    if two:
        for x, y, turn, out in ([(.46, -.04, -.30, False), (.745, -.12, -.16, True)] if not phone else [(.02, -.52, -.24, False), (.315, -.60, -.42, True)]): pick(gloves(out), (x, y, 0), turn)
    if phone: beam((2.1, -1.85, 1.22), (-.04, -.16, .06), 27, 560); camera((-.03, -3.5, 1.62), (-.03, -.16, .075), 84)
    else: beam((2.6, -1.55, 1.05), (.0, .0, .09), 28, 760); camera((.03, -3.4, .80), (.03, 0, .115), 56)


def glove():
    """One box, for the line of the order."""
    small(40, 32); pick(gloves(), (0, 0, 0), .34); camera((0, -2.4, .95), (-.015, 0, .058), 176)


def desk():
    """For the page about the other emails: one of the same boxes, the tape that closes it, and a packing list."""
    paper(1.6, .8); sun(54, 19, 4.8); sky(.46); pick(carton(), (-.24, .20, 0), .46); pick(roll(), (.02, -.20, 0), .3); pick(slip(), (.27, -.10, 0), -.30); camera((.0, -3.3, 1.55), (.0, 0, .115), 100)


def beam(at, to, width, power):
    l = bpy.data.lights.new("beam", "SPOT"); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = power, math.radians(width), .55, .03, (1, .82, .55)
    o = bpy.data.objects.new("beam", l); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - o.location).to_track_quat("-Z", "Y").to_euler()


def lane(narrow=False):
    """The last picture: a service road between rows of saplings, and the one tree somebody had to ask about. Printed in two inks by prints.py."""
    r = np.random.default_rng(8); soil, nt, p = mat("soil", (1, 1, 1), .95); c = nt.nodes.new("ShaderNodeVertexColor"); c.layer_name = "Col"; nt.links.new(c.outputs[0], p.inputs["Base Color"]); EARTH, WORN = np.array([.10, .075, .055]), np.array([.78, .70, .58])
    # The road is the same ground, worn pale by carts. It has no edge of its own: grit thins out into soil over half a metre.
    t = np.linspace(0, 1, 900); y = -9 + 19.6 * t; tt = np.minimum(1, t * 19.6 / 19); mid = 1.62 - 6.4 * (1 - tt) ** 1.55 + .9 * np.sin(tt * math.pi * 1.25) * (1 - tt); w = 1.12 - .40 * t + .02 * np.sin(y * .9)
    u = np.linspace(-1.5, 1.5, 200); X, Q = mid[:, None] + w[:, None] * u, np.repeat(y[:, None], 200, 1); n = lambda k, q: np.sin(X * k + 1.7 * np.sin(Q * k * .7 + q)) * np.sin(Q * k * .9 + 1.3 * np.sin(X * k * .8 - q))
    e = 1.16 - np.abs(u) + .06 * n(1.7, 1) + .025 * n(5, 2); k = np.clip(e / .52, 0, 1); k = k * k * (3 - 2 * k) * (1 - np.clip((y - 9.9) / .6, 0, 1))[:, None]
    k = k * (1 - .13 * np.exp(-((np.abs(u) - .50) / .13) ** 2) + .05 * n(1.4, 3)); mesh("road", np.c_[X.ravel(), Q.ravel(), np.full(X.size, .0006)], [[i * 200 + j, i * 200 + j + 1, (i + 1) * 200 + j + 1, (i + 1) * 200 + j] for i in range(899) for j in range(199)], soil, False, (EARTH + (WORN - EARTH) * np.clip(k, 0, 1)[..., None]).reshape(-1, 3)).visible_shadow = False
    mesh("ground", [(-60, -8, 0), (60, -8, 0), (60, 90, 0), (-60, 90, 0)], [[0, 1, 2, 3]], soil, False, np.repeat(EARTH[None], 4, 0))
    t = np.linspace(0, 1, 240); y = -9 + 19 * t; mid = 1.62 - 6.4 * (1 - t) ** 1.55 + .9 * np.sin(t * math.pi * 1.25) * (1 - t)
    pick(crate() + tree(1.24, 1.05, 12000), (1.62, 9.4, 0), .22, 1.75)
    # Three saplings, planted a few hundred times: copies of a collection cost nothing to build.
    whips = []
    for h, sd in ((.55, 3), (.48, 5), (.62, 7)):
        c = bpy.data.collections.new("whip")
        for o in pot(.24, .235) + tree(h, .8, 1500, sd, .20):
            for old in list(o.users_collection): old.objects.unlink(o)
            c.objects.link(o)
        whips.append(c)
    for row in (-20.4, -18.6, -16.8, -15.0, -13.4, -11.8, -10.4, -9.0, -7.4, -5.8, -4.2, -2.7, 2.7, 4.2, 5.7, 7.2, 8.8, 10.4, 12.0, 13.6):
        for q in np.arange(-3.8, 40, 1.3):
            m = np.interp(q, y, mid) if q < 10 else 1.62 + (q - 10) * .02; x = m + row * .62 + r.normal(0, .07)
            if r.random() < .06 or q < 10 and abs(x - m) < 1.42 or abs(x - 1.62) < 1.7 and 6 < q < 13 or q < -1.2 and x > .2 and not narrow: continue
            e = bpy.data.objects.new("plant", None); e.instance_type = "COLLECTION"; e.instance_collection = whips[r.integers(3)]; bpy.context.collection.objects.link(e)
            e.location, e.rotation_euler, e.scale = (x, q + r.normal(0, .10), 0), (0, 0, r.uniform(0, 6.3)), (r.uniform(.85, 1.25),) * 3
    sun(112, 16, 5.4, 1.0, (1, .86, .62)); sky(.20, (1, .88, .70))
    if narrow: camera((-.25, -9.4, 2.35), (.75, 9, .55), 47)
    else: camera((-1.3, -9.4, 2.25), (-.62, 9, .72), 44)


def lane_phone(): lane(True)


def depth(out, w, ratio):
    """How far away everything is, 0 near and 1 at the horizon, so the print can thin its ink with distance."""
    m = bpy.data.materials.new("far"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = lambda n: nt.nodes.new("ShaderNode" + n); L = nt.links.new
    o, e, c, r = N("OutputMaterial"), N("Emission"), N("CameraData"), N("MapRange"); r.inputs["From Min"].default_value, r.inputs["From Max"].default_value = 6, 56
    L(c.outputs["View Distance"], r.inputs["Value"]); L(r.outputs[0], e.inputs[0]); L(e.outputs[0], o.inputs[0]); bpy.context.view_layer.material_override = m
    render(out, w, ratio, 24, clear=True, view="Raw")


def leaf():
    """One leaf lying on the ground."""
    v, f = st.maple_leaf(); col = np.tile(np.array([.62, .055, .024]), (len(v), 1)); o = mesh("leaves", v @ np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1]]), f, st.leafy("maple", .46, .40, .45), False, col)
    stem = st.tube("stem", [(0, 0, 0), (.02, .03, -.18), (.09, .03, -.36), (.16, .0, -.50)], [.014, .011, .010, .013], mat("stem", (.30, .05, .02), .6)[0], 5)
    g = pick([o, stem], (0, 0, .03)); g.rotation_euler = (math.radians(-90), 0, math.radians(35)); small(50, 30); camera((.12, -2.4, 2.4), (.03, .06, 0), 66)


SHOTS = dict(leaf=(leaf, 1), hero=(hero, 1.6), hero_phone=(hero_phone, 1.0), lav12=(lav12, 1.6), shrubs=(shrubs, 1.9), both=(both, 1.5), pot15=(pot15, 1), box24=(box24, 1), cartons=(cartons, 1.9), range=(range_, 1.75), eight=(lambda: more(False, False), 2.4), ten=(lambda: more(False, True), 2.4), eight_phone=(lambda: more(True, False), 1.25), ten_phone=(lambda: more(True, True), 1.25), glove=(glove, 1), desk=(desk, 1.7), lane=(lane, 2.1), lane_phone=(lane_phone, .82))
MARKS, EXPOSURE = {}, .62
RAW, OPEN = {"eight", "ten", "eight_phone", "ten_phone", "lane", "lane_phone"}, {"lane", "lane_phone"}  # These keep their own ground. The last two have no sky: the page is the sky.

def render(out, w, ratio, spp, clear=False, exposure=0.0, view="AgX"):
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = spp; s.cycles.use_denoising = not clear or exposure > 0; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.cycles.adaptive_threshold = .02; s.cycles.seed = 3
    s.cycles.max_bounces, s.cycles.transmission_bounces, s.cycles.transparent_max_bounces = 8, 8, 10; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_refractive = s.cycles.caustics_reflective = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, round(w / ratio), 100; s.render.film_transparent = clear
    s.view_settings.view_transform = view; s.view_settings.look = "AgX - Medium High Contrast" if view == "AgX" else "None"; s.view_settings.exposure = exposure
    f = s.render.image_settings; f.file_format, f.color_mode, f.color_depth = "PNG", "RGBA", "16"; s.render.filepath = str(out)
    bpy.ops.render.render(write_still=True)


def main():
    a = sys.argv[1:]; shot, out = a[0], Path(a[1]); w = int(a[2]) if len(a) > 2 else 640; spp = int(a[3]) if len(a) > 3 else 24
    bpy.ops.wm.read_factory_settings(use_empty=True); fn, ratio = SHOTS[shot]; cast = fn(); sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = w, round(w / ratio); bpy.context.view_layer.update()
    from bpy_extras.object_utils import world_to_camera_view as at
    print("MARKS", {k: [round(x * 100, 1) for x in (at(sc, sc.camera, Vector(v)).x, 1 - at(sc, sc.camera, Vector(v)).y)] for k, v in MARKS.items()}, flush=True)
    loose = bpy.data.objects.get("loose")
    if cast:
        cam = sc.camera; P = cam.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(), x=w, y=round(w / ratio)) @ cam.matrix_world.inverted(); L = next(o for o in bpy.data.objects if o.name == "sun").matrix_world.to_3x3() @ Vector((0, 0, 1))
        (out / f"{shot}.cast.json").write_text(json.dumps(dict(ratio=ratio, view=[round(x, 6) for r in P.transposed() for x in r], eye=[round(x, 4) for x in cam.matrix_world.translation], sun=[round(x, 4) for x in L], leaves=cast)))
        render(out / f"{shot}.full.png", w, ratio, spp, exposure=EXPOSURE); loose.hide_render = True
    render(out / f"{shot}.png", w, ratio, spp, clear=shot in OPEN, exposure=EXPOSURE)
    if shot in OPEN: depth(out / f"{shot}.depth.png", w, ratio)
    if shot in RAW: return
    for o in [o for o in bpy.data.objects if o.name.startswith("paper")]: bpy.data.objects.remove(o)
    render(out / f"{shot}.mask.png", w, ratio, 24, clear=True)
    if cast:
        loose.hide_render = False
        for o in bpy.data.objects:
            if o != loose: o.hide_render = o.type in ("MESH", "CURVE")
        render(out / f"{shot}.loose.mask.png", w, ratio, 24, clear=True)


if __name__ == "__main__":
    main()
