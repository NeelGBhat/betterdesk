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
from studio import carton, clip, crate, boxwood, camera, fescue, glovebox, gloves, lavender, maple, mesh, mat, pick, pot, reel, roll, rows, ship, slip, strapped, tape_roll, tree_on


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


def above(wide, at=(0, 0), up=5.0):
    """Straight down on the desk. wide: how much of it the picture shows, across. A sheet of paper lies flat to this camera, so the page's own words can lie beside the goods."""
    c = bpy.data.cameras.new("c"); c.sensor_width = 36; c.lens = 36 * up / wide; o = bpy.data.objects.new("c", c); bpy.context.collection.objects.link(o); o.location = (*at, up); bpy.context.scene.camera = o


def morning(): paper(); sun(118, 29, 4.8, 1.2); sky(.46)


def ten(two, x, y, beside):
    """Yesterday's eight boxes, and the two somebody asked for this morning."""
    r = np.random.default_rng(6)
    for i in range(8): pick(glovebox(i, i == 4), (x + (i % 2) * .239 + r.normal(0, .0012), y - (i // 2) * .1080 + r.normal(0, .0010), 0), r.normal(0, .009))
    if two:
        there = set(bpy.data.objects)
        for i, (u, v, turn) in enumerate(beside): pick(glovebox(8 + i), (u, v, 0), turn)
        ADDED.extend(o for o in bpy.data.objects if o not in there)


def down(two):
    """The opening: the receiving desk from above, before the truck. Drawn with the two boxes and without."""
    morning(); pick(ship(), (-.338, .20, 0), .13); ten(two, .10, .285, [(-.245, -.050, .16), (-.275, -.180, -.045)]); pick(tape_roll(), (.40, -.235, 0), .4); above(1.24)


def down_phone(two): morning(); ten(two, .08, .17, [(-.255, -.075, .14), (-.235, -.205, -.05)]); pick(tape_roll(), (-.30, .135, 0), 2.4); above(.98, (-.03, -.02))


def stock(all_):
    """Twelve places for bundles on the floor, seen from above. The truck left ten. The other two came later."""
    morning(); r = np.random.default_rng(11)
    for i in range(12 if all_ else 10): pick(strapped(i), ((i % 4 - 1.5) * .655 + r.normal(0, .004), (1 - i // 4) * .455 + r.normal(0, .004), 0), r.normal(0, .012))
    above(3.05, (-.06, -.03), 9)


def pair(): morning(); pick(ship(seed=2), (-.19, .03, 0), .10); pick(ship(seed=5), (.17, -.04, 0), -.06); above(1.06, (-.05, -.01))
def binder(): morning(); pick(clip(), (0, 0, 0), .04); above(.17, (-.006, -.004), 2)
def loop(): morning(); pick(tape_roll(), (0, 0, 0), .4); above(.27, (-.02, -.012), 2)


def reels():
    """The same cable three ways: one long reel, and two short ones that add up to the same number of feet."""
    paper(1.4, .7); sun(54, 19, 4.8); sky(.46); pick(reel(.235, 1.0), (.42, .10, 0), .98); pick(reel(.175, .92), (-.22, -.04, 0), .86); pick(reel(.175, .92), (-.66, .08, 0), 1.08); camera((-.12, -5.2, 1.05), (-.12, 0, .205), 104)


def shelf():
    """Cleaning supplies on paper: four boxes of gloves, one of them open."""
    paper(1.4, .7); sun(54, 19, 4.8); sky(.46); pick(gloves(False), (-.10, .10, 0), .06); pick(gloves(False), (.155, .09, 0), -.03); pick(gloves(False), (.02, .10, .1285), -.05); pick(gloves(), (-.34, -.10, 0), .34); pick(roll(), (.36, -.08, 0), .3); camera((-.02, -3.6, 1.2), (-.02, 0, .115), 104)


def dusk(narrow=False):
    """The last light on the bench: the order that was finished, all of it in the lamp, and the roll of tape on its corner. The email on it is the page's own (scripts/email.cjs)."""
    paper(2.2, .8); bpy.data.materials["paper"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (.060, .028, .013, 1); sky(.05, (1, .8, .62))
    ink = bpy.data.images.load(str(Path(__file__).resolve().parent / "email.png")); w, h, n = .46, .46 * ink.size[1] / ink.size[0], 48; m = mat("sheet2", (.90, .74, .50), .8)[0]; N, L = m.node_tree.nodes, m.node_tree.links; B = N["Principled BSDF"]
    tex, mix = N.new("ShaderNodeTexImage"), N.new("ShaderNodeMix"); tex.image, mix.data_type = ink, "RGBA"; mix.inputs["A"].default_value = (.90, .74, .50, 1); L.new(tex.outputs["Alpha"], mix.inputs["Factor"]); L.new(tex.outputs["Color"], mix.inputs["B"]); L.new(mix.outputs["Result"], B.inputs["Base Color"])
    X, Y = np.meshgrid(np.linspace(-w / 2, w / 2, n), np.linspace(-h / 2, h / 2, n)); lift = lambda d: .030 * np.clip(1 - d / .15, 0, 1) ** 2.2; Z = .0010 + lift(np.hypot(X - w / 2, Y + h / 2)) + .6 * lift(np.hypot(X - w / 2, Y - h / 2))
    q = mesh("sheet", np.c_[X.ravel(), Y.ravel(), Z.ravel()], [[i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j] for i in range(n - 1) for j in range(n - 1)], m); uv = q.data.uv_layers.new(name="uv").data
    for l in q.data.loops: x, y, _ = q.data.vertices[l.vertex_index].co; uv[l.index].uv = (x / w + .5, y / h + .5)
    q.rotation_euler.z = -.10; pick(tape_roll(), (-.330, .050, .001) if not narrow else (-.215, .275, .001), .2, 1.25)
    if narrow: beam((1.5, 1.3, 1.10), (.0, .02, .0), 28, 330); camera((.0, -1.75, 1.35), (-.01, .045, .0), 74)
    else: beam((2.0, 1.4, 1.15), (-.04, .0, .0), 23, 480); camera((-.05, -2.05, 1.28), (-.05, .01, .0), 60)


def beam(at, to, width, power):
    l = bpy.data.lights.new("beam", "SPOT"); l.energy, l.spot_size, l.spot_blend, l.shadow_soft_size, l.color = power, math.radians(width), .55, .03, (1, .82, .55)
    o = bpy.data.objects.new("beam", l); bpy.context.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(to) - o.location).to_track_quat("-Z", "Y").to_euler()


SHOTS = dict(hero=(hero, 1.6), hero_phone=(hero_phone, 1.0), lav12=(lav12, 1.6), shrubs=(shrubs, 1.9), both=(both, 1.5), pot15=(pot15, 1), box24=(box24, 1), cartons=(cartons, 1.9), range=(range_, 1.75), eight=(lambda: more(False, False), 2.4), ten=(lambda: more(False, True), 2.4), eight_phone=(lambda: more(True, False), 1.25), ten_phone=(lambda: more(True, True), 1.25), glove=(glove, 1), desk=(desk, 1.7),
             down=(lambda: down(False), 1.35), down_two=(lambda: down(True), 1.35), down_phone=(lambda: down_phone(False), 1.28), down_phone_two=(lambda: down_phone(True), 1.28), stock=(lambda: stock(False), 1.9), stock_two=(lambda: stock(True), 1.9),
             pair=(pair, 1.55), binder=(binder, 1.3), loop=(loop, 1.3), reels=(reels, 1.75), shelf=(shelf, 1.6), dusk=(dusk, 2.6), dusk_phone=(lambda: dusk(True), 1.5))
MARKS, ADDED, EXPOSURE = {}, [], .62
RAW = {"eight", "ten", "eight_phone", "ten_phone", "dusk", "dusk_phone"}  # These keep their own ground.

def render(out, w, ratio, spp, clear=False, exposure=0.0, view="AgX", bounces=8):
    s = bpy.context.scene; s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = spp; s.cycles.use_denoising = not clear or exposure > 0; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.cycles.adaptive_threshold = .02; s.cycles.seed = 3
    s.cycles.max_bounces, s.cycles.transmission_bounces, s.cycles.transparent_max_bounces = bounces, 8, 10; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_refractive = s.cycles.caustics_reflective = False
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
    render(out / f"{shot}.png", w, ratio, spp, exposure=EXPOSURE)
    if shot in RAW: return
    for o in [o for o in bpy.data.objects if o.name.startswith("paper")]: bpy.data.objects.remove(o)
    render(out / f"{shot}.mask.png", w, ratio, 24, clear=True)
    if ADDED:  # The goods that came later, by themselves, so that they can be moved without what stands behind them.
        for o in bpy.data.objects: o.hide_render = o.type in ("MESH", "CURVE") and o not in ADDED
        render(out / f"{shot}.added.mask.png", w, ratio, 24, clear=True)
    if cast:
        loose.hide_render = False
        for o in bpy.data.objects:
            if o != loose: o.hide_render = o.type in ("MESH", "CURVE")
        render(out / f"{shot}.loose.mask.png", w, ratio, 24, clear=True)


if __name__ == "__main__":
    main()
