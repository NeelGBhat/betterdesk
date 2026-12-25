"""The studio. Draws every product picture on the site with Blender: python scripts/studio.py <shot> <out.png> [width] [samples]
Needs the `bpy` package. Everything is modelled here, so there is nothing to license and nothing that looks like a real brand."""
import sys, math
import numpy as np
import bpy
from mathutils import Matrix, Vector

R = np.random.default_rng(7)
D = bpy.data
IN = 0.0254


# ---------- meshes ----------
def mesh(name, verts, faces, mat, smooth=True, cols=None):
    me = D.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts] if len(verts) < 5000 else verts.tolist(), [], faces if isinstance(faces, list) else faces.tolist())
    if cols is not None:
        a = me.color_attributes.new("Col", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.c_[cols, np.ones(len(cols))].astype(np.float32).ravel())
    if smooth:
        me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    me.update()
    ob = D.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    return ob


def scatter(name, v, f, mats, cols, mat, smooth=True):
    """One mesh made of many copies of a small one, each with its own place and colour."""
    v, f, mats = np.asarray(v, float), np.asarray(f), np.asarray(mats, float)
    n, k = len(mats), len(v)
    h = np.c_[v, np.ones(k)]
    out = np.einsum("nij,kj->nki", mats[:, :3, :], h).reshape(-1, 3)
    faces = (f[None] + (np.arange(n) * k)[:, None, None]).reshape(-1, f.shape[1])
    return mesh(name, out, faces, mat, smooth, np.repeat(np.asarray(cols), k, 0))


def lathe(name, prof, mat, seg=128, ripple=None):
    """prof: (radius, height) pairs from the outside bottom, over the rim, to the inside."""
    a = np.linspace(0, 2 * math.pi, seg, endpoint=False)
    vs = []
    for r, z in prof:
        rr = r + (ripple(a, r, z) if ripple else 0)
        vs.append(np.c_[rr * np.cos(a), rr * np.sin(a), np.full(seg, z)])
    v = np.concatenate(vs)
    f = [[i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j] for i in range(len(prof) - 1) for j in range(seg)]
    return mesh(name, v, f, mat)


def box(name, size, loc, mat, bevel=0.002, rot=(0, 0, 0), seg=3):
    x, y, z = (s / 2 for s in size)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
    ob = mesh(name, v, f, mat, smooth=False)
    ob.location, ob.rotation_euler = loc, rot
    if bevel:
        m = ob.modifiers.new("b", "BEVEL"); m.width, m.segments, m.limit_method = bevel, seg, "NONE"
        ob.modifiers.new("n", "WEIGHTED_NORMAL")
        ob.data.polygons.foreach_set("use_smooth", np.ones(6, bool))
    return ob


def tube(name, pts, radii, mat, res=6):
    c = D.curves.new(name, "CURVE"); c.dimensions = "3D"; c.bevel_depth = 1; c.bevel_resolution = res; c.use_fill_caps = True
    s = c.splines.new("POLY"); s.points.add(len(pts) - 1)
    for p, q, r in zip(s.points, pts, radii):
        p.co, p.radius = (*q, 1), r
    s.use_smooth = True
    ob = D.objects.new(name, c); bpy.context.collection.objects.link(ob); c.materials.append(mat)
    return ob


def frame(d, up=(0, 0, 1)):
    d = np.asarray(d, float); d = d / np.linalg.norm(d)
    x = np.cross(up, d); n = np.linalg.norm(x)
    x = np.array([1.0, 0, 0]) if n < 1e-6 else x / n
    return np.c_[x, np.cross(d, x), d]  # columns: side, normal, direction


def place(pos, rot3, scale):
    m = np.eye(4); m[:3, :3] = rot3 * scale; m[:3, 3] = pos
    return m


# ---------- materials ----------
def mat(name, base=(0.5, 0.5, 0.5), rough=0.5, metal=0.0, **kw):
    m = D.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*base, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m, m.node_tree, b


def bump(nt, b, tex_out, strength=0.2, dist=0.001):
    n = nt.nodes.new("ShaderNodeBump"); n.inputs["Strength"].default_value = strength; n.inputs["Distance"].default_value = dist
    nt.links.new(tex_out, n.inputs["Height"]); nt.links.new(n.outputs["Normal"], b.inputs["Normal"])


def noise(nt, scale, detail=6, stretch=None, rough=0.55):
    t = nt.nodes.new("ShaderNodeTexNoise"); t.inputs["Scale"].default_value = scale; t.inputs["Detail"].default_value = detail; t.inputs["Roughness"].default_value = rough
    co = nt.nodes.new("ShaderNodeTexCoord")
    if stretch:
        mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = stretch
        nt.links.new(co.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], t.inputs["Vector"])
    else:
        nt.links.new(co.outputs["Object"], t.inputs["Vector"])
    return t


def ramp(nt, src, stops):
    r = nt.nodes.new("ShaderNodeValToRGB"); nt.links.new(src, r.inputs["Fac"]); e = r.color_ramp.elements
    while len(e) < len(stops):
        e.new(0.5)
    for el, (p, c) in zip(e, stops):
        el.position, el.color = p, (*c, 1)
    return r


def plastic(name="plastic", base=(0.020, 0.020, 0.022), rough=0.34):
    m, nt, b = mat(name, base, rough); bump(nt, b, noise(nt, 900, 3).outputs["Fac"], 0.12, 0.0004); return m


def cardboard():
    m, nt, b = mat("cardboard", rough=0.82)
    n = noise(nt, 38, 9, (1, 1, 7)); nt.links.new(ramp(nt, n.outputs["Fac"], [(0.25, (0.42, 0.262, 0.142)), (0.75, (0.52, 0.335, 0.19))]).outputs["Color"], b.inputs["Base Color"])
    bump(nt, b, noise(nt, 420, 4, (1, 1, 0.12)).outputs["Fac"], 0.22, 0.0006); return m


def wood(seed):
    m, nt, b = mat(f"wood{seed}", rough=0.62)
    n = noise(nt, 9, 10, (0.6, 9, 9), 0.6); n.inputs["Distortion"].default_value = 0.7
    co = nt.nodes.new("ShaderNodeObjectInfo"); ad = nt.nodes.new("ShaderNodeMath"); ad.operation = "ADD"
    n.noise_dimensions = "4D"; n.inputs["W"].default_value = seed * 3.7
    t = seed % 5 * 0.018
    nt.links.new(ramp(nt, n.outputs["Fac"], [(0.28, (0.23 + t, 0.115 + t * .6, 0.052)), (0.5, (0.42 + t, 0.235 + t * .6, 0.115)), (0.74, (0.54 + t, 0.33 + t * .6, 0.175))]).outputs["Color"], b.inputs["Base Color"])
    bump(nt, b, n.outputs["Fac"], 0.25, 0.0012); return m


def leafy(name, trans=0.35, rough=0.42, spec=0.4):
    """Reads its colour from the mesh. Lets some light through, as a leaf does."""
    m, nt, b = mat(name, rough=rough); b.inputs["Specular IOR Level"].default_value = spec
    a = nt.nodes.new("ShaderNodeVertexColor"); a.layer_name = "Col"
    t = nt.nodes.new("ShaderNodeBsdfTranslucent"); x = nt.nodes.new("ShaderNodeMixShader"); x.inputs["Fac"].default_value = trans
    out = nt.nodes["Material Output"]
    nt.links.new(a.outputs["Color"], b.inputs["Base Color"]); nt.links.new(a.outputs["Color"], t.inputs["Color"])
    nt.links.new(b.outputs[0], x.inputs[1]); nt.links.new(t.outputs[0], x.inputs[2]); nt.links.new(x.outputs[0], out.inputs["Surface"])
    return m


# ---------- goods ----------
def group(objs, loc=(0, 0, 0), rz=0.0, scale=1.0):
    e = D.objects.new("group", None); bpy.context.collection.objects.link(e)
    for o in objs:
        o.parent = e
    e.location, e.rotation_euler, e.scale = loc, (0, 0, rz), (scale,) * 3
    return e


def soil(r, z):
    m, nt, b = mat("soil", rough=0.95)
    nt.links.new(ramp(nt, noise(nt, 90, 6).outputs["Fac"], [(0.3, (0.012, 0.008, 0.005)), (0.75, (0.07, 0.042, 0.024))]).outputs["Color"], b.inputs["Base Color"])
    n = 60
    a, rr = np.meshgrid(np.linspace(0, 2 * math.pi, n, endpoint=False), np.linspace(0, 1, 22))
    v = np.c_[(rr * r * np.cos(a)).ravel(), (rr * r * np.sin(a)).ravel(), (z + 0.02 * r * (1 - rr**2) + R.normal(0, 0.012 * r, rr.shape)).ravel()]
    f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(21) for j in range(n)]
    obs = [mesh("soil", v, f, m, smooth=False)]
    cube = np.array([(-1, -1, -1), (1, -1, -1), (1, 1, -1), (-1, 1, -1), (-1, -1, 1), (1, -1, 1), (1, 1, 1), (-1, 1, 1)]) * (0.5, 0.22, 0.16)
    cf = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]
    k = int(900 * min(1, r / 0.2)); mats, cols = [], []
    for _ in range(k):
        q, t = r * 0.97 * math.sqrt(R.random()), R.random() * 7
        e = Matrix.Rotation(R.random() * 7, 3, "Z") @ Matrix.Rotation(R.normal(0, 0.5), 3, "X")
        mats.append(place((q * math.cos(t), q * math.sin(t), z + 0.018 * r + R.random() * 0.012 * r), np.array(e), R.uniform(0.008, 0.026)))
        c = R.uniform(0.35, 1.25); cols.append((0.11 * c, 0.058 * c, 0.03 * c))
    obs.append(scatter("bark", cube, cf, mats, cols, leafy("bark", 0, 0.9, 0.1), False))
    return obs


def pot(top, h, black=None):
    """A nursery container: a thick rolled rim, a slight taper and two steps in the wall."""
    r, m = top / 2, black or plastic(); b = r * 0.8; t = max(0.0022, r * 0.014); rim = h * 0.085
    def at(z): return b + (r * 0.955 - b) * z / h
    prof = [(b * 0.9, 0), (b * 0.985, 0), (b, h * 0.012), (at(h * .13), h * .13), (at(h * .135) + t * .7, h * .14), (at(h * .80) + t * .7, h * .80), (at(h * .805) + t * 1.7, h * .812),
            (at(h - rim) + t * 1.7, h - rim), (r * 0.992, h - rim * 0.98), (r, h - rim * 0.86), (r, h - rim * 0.16), (r * 0.993, h - rim * 0.03), (r * 0.98, h), (r * 0.955, h - rim * 0.03), (r * 0.945, h - rim * 0.3), (b * 0.98, h * 0.2)]
    ob = lathe("pot", prof, m, 160)
    bv = ob.modifiers.new("b", "BEVEL"); bv.width, bv.segments, bv.angle_limit = r * 0.006, 2, math.radians(25)
    return [ob] + soil(r * 0.95, h * 0.9)


def crate(top=24 * IN, h=0.5):
    """A 24 inch box: four tapered walls of boards, corner posts and two steel bands."""
    ws = [wood(i) for i in range(6)]; steel = mat("band", (0.32, 0.32, 0.33), 0.38, 1.0)[0]; obs = []; n = 5; bh = h / n; k = 0.86
    def half(z): return top / 2 * (k + (1 - k) * z / h)
    tilt = math.atan((top / 2) * (1 - k) / h)
    for side in range(4):
        rz = Matrix.Rotation(side * math.pi / 2, 4, "Z")
        for i in range(n):
            z = (i + 0.5) * bh; w = half(z)
            o = box("board", (2 * w + (0.02 if side % 2 else -0.012), 0.02, bh - 0.004), (0, 0, 0), ws[(i * 2 + side * 3) % 6], 0.0022)
            o.matrix_world = rz @ Matrix.Translation((R.normal(0, 0.0012), -w, z)) @ Matrix.Rotation(tilt, 4, "X"); obs.append(o)
        for sx in (-1, 1):
            w = half(h / 2)
            o = box("post", (0.05, 0.018, h + 0.004), (0, 0, 0), ws[(side + sx) % 6], 0.0022)
            o.matrix_world = rz @ Matrix.Translation((sx * (w - 0.075), -w - 0.0185, h / 2)) @ Matrix.Rotation(tilt, 4, "X"); obs.append(o)
        for z in (h * 0.2, h * 0.8):
            w = half(z)
            o = box("steel", (2 * w + 0.052, 0.0016, 0.019), (0, 0, 0), steel, 0.0004)
            o.matrix_world = rz @ Matrix.Translation((0, -w - 0.0285, z)) @ Matrix.Rotation(tilt, 4, "X"); obs.append(o)
    w = half(h * .9) - 0.012
    s = soil(w * 1.38, h * 0.88)
    for o in s:  # A round of soil cut to the square of the box.
        co = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get("co", co); co = co.reshape(-1, 3); co[:, :2] = np.clip(co[:, :2], -w, w); o.data.vertices.foreach_set("co", co.ravel())
    return obs + s


def carton(s=12 * IN):
    """A 12 by 12 by 12 inch box, closed with clear tape."""
    c = cardboard(); t = 0.004; obs = []
    inner = mat("gap", (0.05, 0.03, 0.018), 0.9)[0]
    obs.append(box("core", (s - 0.006, s - 0.006, s - 0.006), (0, 0, s / 2), inner, 0.002))
    for a in range(4):
        o = box("side", (s - (0 if a % 2 else 2 * t) + 0.0006, t, s - 0.0045), (0, 0, 0), c, 0.0013)
        o.matrix_world = Matrix.Rotation(a * math.pi / 2, 4, "Z") @ Matrix.Translation((0, -s / 2 + t / 2, s / 2 - 0.001)); obs.append(o)
    for sx in (-1, 1):
        o = box("flap", (s / 2 - 0.0011, s - 0.0006, t), (sx * (s / 4 + 0.0004), 0, s - t / 2 + 0.0004), c, 0.0014); o.rotation_euler = (0, sx * 0.004, 0); obs.append(o)
    tape = mat("tape", (0.62, 0.47, 0.32), 0.13, **{"Transmission Weight": 0.55, "Coat Weight": 1.0, "Coat Roughness": 0.08, "Alpha": 0.62})[0]
    obs.append(box("tape", (0.05, s + 0.0012, 0.0006), (0, 0, s + 0.0011), tape, 0.0002))
    for sy in (-1, 1):
        obs.append(box("tape", (0.05, 0.0006, 0.062), (0, sy * (s / 2 + 0.0007), s - 0.03), tape, 0.0002))
    return obs


def roll():
    """A roll of clear tape on a paper core."""
    clear = mat("clear", (0.9, 0.93, 0.95), 0.06, **{"Transmission Weight": 0.82, "IOR": 1.47, "Coat Weight": 0.6})[0]; core = cardboard(); w = 0.048
    def ring(n, a, b, m): return lathe(n, [(a, 0), (b - 0.0006, 0), (b, 0.0006), (b, w - 0.0006), (b - 0.0006, w), (a, w), (a, 0)], m, 160)
    return [ring("tape", 0.0415, 0.062, clear), ring("core", 0.0375, 0.0414, core)]


PURPLE = (0.42, 0.035, 0.60)


def jug(cap=(0.86, 0.86, 0.87)):
    """A one gallon jug of something purple, with no label, because nobody said what it was."""
    w, d, h = 0.176, 0.124, 0.265
    glass = mat("hdpe", (0.965, 0.955, 0.985), 0.2, **{"Transmission Weight": 1.0, "IOR": 1.08, "Coat Weight": 0.9, "Coat Roughness": 0.1})[0]
    liquid = mat("liquid", PURPLE, 0.06, **{"Transmission Weight": 0.92, "IOR": 1.33})[0]
    v = liquid.node_tree.nodes.new("ShaderNodeVolumeAbsorption"); v.inputs["Color"].default_value = (0.72, 0.12, 0.80, 1); v.inputs["Density"].default_value = 17
    liquid.node_tree.links.new(v.outputs[0], liquid.node_tree.nodes["Material Output"].inputs["Volume"])

    def body(k, top, mt, name):
        n = 96; a = np.linspace(0, 2 * math.pi, n, endpoint=False); p = 0.36
        sx, sy = np.sign(np.cos(a)) * np.abs(np.cos(a)) ** p, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** p
        rows = [(0.86, 0.0), (0.955, 0.003), (0.99, 0.012), (1, 0.026), (1, 0.6), (1, 0.70), (0.985, 0.76), (0.93, 0.82), (0.80, 0.872), (0.60, 0.91), (0.40, 0.935), (0.30, 0.95)]
        vs, cut = [], top / h
        for s, z in rows:
            if z > cut: s = np.interp(cut, [r[1] for r in rows], [r[0] for r in rows]); z = cut
            q = max(0.0, (z - 0.70) / 0.25)  # The shoulders turn from a rounded square into a round neck, set to one side.
            x = (1 - q) * sx * w / 2 * s + q * np.cos(a) * 0.062 * s + 0.030 * q
            y = (1 - q) * sy * d / 2 * s + q * np.sin(a) * 0.062 * s
            vs.append(np.c_[x * k, y * k, np.full(n, z * h + (0.0016 if k < 1 else 0))])
            if z >= cut: break
        v = np.concatenate(vs); m = len(vs)
        f = [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m - 1) for j in range(n)]
        f += [list(range(n))[::-1], list(range((m - 1) * n, m * n))]
        o = mesh(name, v, f, mt); sb = o.modifiers.new("s", "SUBSURF"); sb.levels = sb.render_levels = 2
        o.data.edges.foreach_set("use_seam", np.zeros(len(o.data.edges), bool)); return o

    shell, fill = body(1, h, glass, "shell"), body(0.965, h * 0.79, liquid, "fill")
    neck = lathe("neck", [(0.0185, 0), (0.0185, 0.018)], glass, 96); neck.location = (0.030, 0, h * 0.945)
    ribs = lambda a, r, z: (0.0005 * np.sign(np.sin(a * 60)) if r > 0.0225 and 0.003 < z < 0.021 else 0)
    c = lathe("cap", [(0.021, 0), (0.0232, 0.001), (0.0234, 0.004), (0.0234, 0.02), (0.0226, 0.0232), (0.02, 0.0242), (0.0, 0.0242)], plastic("cap", cap, 0.34), 240, ribs); c.location = (0.030, 0, h * 0.958)
    hp = [(0.002, 0, h * .885), (-0.022, 0, h * .968), (-0.052, 0, h * .985), (-0.072, 0, h * .945), (-0.0815, 0, h * .86), (-0.080, 0, h * .70)]
    t = np.linspace(0, 1, 40); q = np.array([np.interp(t, np.linspace(0, 1, 6), [p[i] for p in hp]) for i in range(3)]).T
    for _ in range(14): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    return [shell, fill, neck, c, tube("handle", q, [0.0088] * 40, glass, 8)]


def spray():
    """A trigger bottle, also purple."""
    m = mat("bottle", (0.965, 0.955, 0.985), 0.14, **{"Transmission Weight": 1.0, "IOR": 1.08, "Coat Weight": 1.0})[0]
    liquid = mat("liquid2", PURPLE, 0.05, **{"Transmission Weight": 0.92, "IOR": 1.33})[0]
    v = liquid.node_tree.nodes.new("ShaderNodeVolumeAbsorption"); v.inputs["Color"].default_value = (0.72, 0.12, 0.80, 1); v.inputs["Density"].default_value = 30
    liquid.node_tree.links.new(v.outputs[0], liquid.node_tree.nodes["Material Output"].inputs["Volume"])
    shell = [(0.0, 0.0), (0.040, 0.0), (0.0435, 0.004), (0.044, 0.012), (0.044, 0.125), (0.0425, 0.142), (0.037, 0.158), (0.027, 0.172), (0.0185, 0.182), (0.0155, 0.192), (0.0155, 0.205)]
    a = lathe("shell", shell, m, 128)
    b = lathe("fill", [(0.0, 0.002)] + [(r * 0.965, z + 0.002) for r, z in shell[1:5]] + [(0.0425, 0.128), (0.0, 0.128)], liquid, 128)
    p = plastic("trigger", (0.88, 0.88, 0.89), 0.32)
    collar = lathe("collar", [(0.0, 0.193), (0.0195, 0.193), (0.0198, 0.195), (0.0198, 0.212), (0.018, 0.215), (0.0, 0.215)], p, 160, lambda a, r, z: 0.0004 * np.sign(np.sin(a * 48)) if r > 0.0195 else 0)
    head = box("head", (0.083, 0.024, 0.030), (-0.012, 0, 0.234), p, 0.009, seg=8); stem = box("stem", (0.024, 0.02, 0.03), (0.002, 0, 0.222), p, 0.006, seg=6)
    nose = lathe("nose", [(0, 0), (0.0088, 0), (0.0094, 0.001), (0.0094, 0.011), (0.0086, 0.0125), (0, 0.0125)], plastic("nose", (0.10, 0.03, 0.26), 0.3), 96); nose.rotation_euler = (0, -math.pi / 2, 0); nose.location = (-0.052, 0, 0.236)
    t = np.linspace(0, 1, 18); lever = tube("lever", np.c_[-0.030 - 0.017 * np.sin(t * 1.9), np.zeros(18), 0.222 - 0.058 * t], 0.0062 - 0.0018 * t, p, 6)
    return [a, b, collar, head, stem, nose, lever]


def sweep(pts, rx, ry, n=28):
    """A closed, flattened tube along a line of points: one finger, or the palm."""
    pts, a, vs = np.asarray(pts, float), np.linspace(0, 2 * math.pi, n, endpoint=False), []
    for i, p in enumerate(pts):
        f = frame(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)], (0, 1, 0)); vs.append(p + np.outer(np.cos(a) * rx[i], f[:, 0]) + np.outer(np.sin(a) * ry[i], f[:, 1]))
    m = len(pts); return np.concatenate(vs), [[i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j] for i in range(m - 1) for j in range(n)] + [list(range(n))[::-1], list(range((m - 1) * n, m * n))]


def gloves():
    """A box of gloves with one glove standing out of the top. Purple as well."""
    card = mat("carton", (0.86, 0.86, 0.875), 0.46)[0]; w, d, h = 0.235, 0.118, 0.072
    b = box("box", (w, d, h), (0, 0, h / 2), card, 0.0016)
    a = np.linspace(0, 2 * math.pi, 80, endpoint=False)
    hole = mesh("hole", np.c_[0.058 * np.cos(a), 0.020 * np.sin(a), np.full(80, h + 0.0004)], [list(range(80))], mat("dark", (0.03, 0.012, 0.08), 0.8)[0], False)
    m, nt, p = mat("nitrile", (0.25, 0.040, 0.50), 0.40, **{"Subsurface Weight": 0.2, "Coat Weight": 0.25, "Coat Roughness": 0.3}); bump(nt, p, noise(nt, 70, 5).outputs["Fac"], 0.45, 0.003)
    t = np.linspace(0, 1, 26); tip = np.sqrt(np.clip(1 - np.clip((t - .86) / .14, 0, 1) ** 2, 1e-4, 1)); V, F = [], []
    def add(v, f): k = sum(len(x) for x in V); V.append(v); F.extend([[i + k for i in q] for q in f])
    add(*sweep(np.c_[.002 * np.sin(t * 5), .003 * np.sin(t * 4), h - .012 + t * .098], (.036 - .007 * np.sin(np.clip(t * 1.5, 0, 1) * math.pi) + .006 * t) * np.minimum(1, tip + .55), .0105 + .004 * np.sin(t * math.pi)))
    for x, ln, lean, back, r in [(-.0305, .052, -.30, .10, .0082), (-.0105, .066, -.08, .02, .0092), (.0105, .070, .07, -.12, .0094), (.0305, .060, .24, .16, .0090)]:
        add(*sweep(np.c_[x + lean * t * ln * (.6 + .5 * t), back * t * t * ln, h + .066 + t * (ln + .012)], r * tip, r * .74 * tip))
    add(*sweep(np.c_[.026 + .050 * t ** .8, -.004 - .010 * t, h + .022 + .052 * t ** 1.25], .0105 * tip, .0088 * tip))
    g = mesh("glove", np.concatenate(V), F, m)
    rm = g.modifiers.new("r", "REMESH"); rm.mode, rm.voxel_size, rm.use_smooth_shade = "VOXEL", 0.0011, True
    sm = g.modifiers.new("s", "SMOOTH"); sm.factor, sm.iterations = 0.5, 9
    tx = D.textures.new("folds", "CLOUDS"); tx.noise_scale = 0.022; dp = g.modifiers.new("d", "DISPLACE"); dp.texture, dp.strength, dp.mid_level = tx, 0.0042, 0.5
    return [b, hole, g]


# ---------- plants ----------
def maple_leaf():
    """Seven narrow lobes with toothed edges, folded a little along each vein."""
    lobes = [(-118, .42), (-78, .72), (-39, .94), (0, 1.0), (39, .94), (78, .72), (118, .42)]
    pts = [(0, 0, 0)]; ring = []
    for i, (ang, ln) in enumerate(lobes):
        a = math.radians(ang)
        for side, t in [(-1, .30), (-1, .55), (-1, .78), (0, 1), (1, .78), (1, .55), (1, .30)]:
            w = {.30: .105, .55: .115, .78: .062, 1: 0}[t] * (0.75 + 0.35 * ln)
            x, y = side * w, t * ln
            z = -0.10 * t * t * ln + (0.05 if side else 0.0) * (1 if t < .8 else .4)
            ring.append((x * math.cos(a) + y * math.sin(a), y * math.cos(a) - x * math.sin(a), z))
        if i < 6:
            b = math.radians((ang + lobes[i + 1][0]) / 2); q = 0.20
            ring.append((q * math.sin(b), q * math.cos(b), 0.035))
    pts += ring; n = len(ring)
    tri = [[0, 1 + i, 1 + i + 1] for i in range(n - 1)]
    p = np.array(pts); p = np.c_[p[:, 0], p[:, 2], p[:, 1]]  # side, normal, direction
    return p * 0.5, np.array(tri)


def maple(h=1.0, spread=1.0, leaves=9000, seed=12, tone=1.0):
    """A Japanese maple: three low trunks, flat layers of foliage, leaves that hang."""
    r = np.random.default_rng(seed)
    bark, nt, b = mat("bark", (0.10, 0.072, 0.058), 0.8); nt.links.new(ramp(nt, noise(nt, 26, 8, (3, 3, .7)).outputs["Fac"], [(.3, (.035, .025, .021)), (.75, (.17, .125, .10))]).outputs["Color"], b.inputs["Base Color"]); bump(nt, b, noise(nt, 60, 6, (3, 3, .6)).outputs["Fac"], .5, .004)
    obs, tips = [], []

    def grow(p, d, ln, rad, depth):
        k = 9; pts, rr = [p], [rad]; d = d / np.linalg.norm(d); lift = 0.10 if depth < 2 else -0.05
        wob = r.normal(0, 1, 3)
        for i in range(k):
            wob = wob * .7 + r.normal(0, .55, 3)
            d = d + wob * 0.10 + np.array([0, 0, lift - max(0, d[2]) * .10 * (depth > 0)]); d /= np.linalg.norm(d)
            pts.append(pts[-1] + d * ln / k); rr.append(rad * (1 - .55 * (i + 1) / k))
        obs.append(tube("branch", pts, rr, bark, 5))
        if depth >= 2:
            tips.extend((pts[i], d, depth) for i in range(3, k + 1))
        if depth == 4: return
        for j in range([4, 4, 4, 3][depth]):
            i = r.integers(4, k + 1) if j else k
            a = r.uniform(0, 2 * math.pi); out = np.array([math.cos(a), math.sin(a), 0]); q = np.array(pts[i]); c = q * (1, 1, 0); cn = np.linalg.norm(c)
            if cn > .02: out = out * .75 + c / cn * .8
            grow(q, d * .55 + out * [.8, .95, 1.0, 1.0][depth] * spread + np.array([0, 0, [.35, .16, .04, .0][depth]]), ln * r.uniform(.60, .80), rr[i] * r.uniform(.62, .78), depth + 1)

    for i in range(3):
        a = i * 2.1 + .5; grow(np.array([math.cos(a), math.sin(a), 0]) * .018 * h, np.array([math.cos(a) * .55, math.sin(a) * .55, 1.0]), .43 * h, .025 * h, 0)
    v, f = maple_leaf(); mats, cols = [], []
    P = np.array([t[0] for t in tips])
    for _ in range(leaves):
        i = r.integers(len(P)); p = P[i] + r.normal(0, 1, 3) * (.040, .040, .016) * h
        a = r.uniform(0, 2 * math.pi); o = p * (1, 1, 0); o = o / (np.linalg.norm(o) + 1e-6)
        d = np.array([math.cos(a), math.sin(a), 0]) * .8 + o * .7 + np.array([0, 0, r.uniform(-1.0, -.1)])
        fr = frame(d); roll_ = np.array(Matrix.Rotation(r.normal(0, .45), 3, "Z")); s = r.uniform(.055, .10) * h ** .5
        mats.append(place(p, fr @ roll_, s))
        g = r.random(); c = np.array([.40, .008, .014]) * (1 - g) + np.array([.78, .040, .016]) * g
        cols.append(c * r.uniform(.55, 1.12) * tone)
    obs.append(scatter("leaves", v, f, mats, cols, leafy("maple", .46, .40, .45), False))
    return obs


def boxwood(rad, z, n=9000):
    u = np.linspace(0, 1, 6); v = [(0, 0, 0)]
    for t in u[1:-1]: w = .30 * math.sin(math.pi * t) ** .8; v += [(-w, .06, t), (0, 0, t), (w, .06, t)]
    v.append((0, 0, 1)); f = [[0, 2, 1], [0, 3, 2]]
    for i in range(3): a = 1 + 3 * i; f += [[a, a + 1, a + 4], [a, a + 4, a + 3], [a + 1, a + 2, a + 5], [a + 1, a + 5, a + 4]]
    f += [[10, 11, 13], [11, 12, 13]]
    mats, cols = [], []
    for _ in range(n):
        d = R.normal(0, 1, 3); d /= np.linalg.norm(d); d[2] = max(d[2], -.72); d /= np.linalg.norm(d)
        lump = 1 + .045 * math.sin(d[0] * 9 + 1) * math.sin(d[1] * 8) + .03 * math.sin(d[2] * 13)
        q = R.random() ** .5; p = d * rad * lump * (.80 + .22 * q)
        dd = d + R.normal(0, .62, 3); mats.append(place(p + (0, 0, z), frame(dd, R.normal(0, 1, 3)), R.uniform(.018, .030) * (rad / .16) ** .4))
        c = np.array([.050, .150, .022]) * (1 - q) + np.array([.17, .36, .055]) * q; cols.append(c * R.uniform(.55, 1.2))
    a = np.linspace(0, 2 * math.pi, 40, endpoint=False)
    core = lathe("core", [(rad * .80 * math.sin(t), z - rad * .80 * math.cos(t)) for t in np.linspace(.75, math.pi - .001, 20)], mat("shade", (.010, .022, .006), 1)[0], 48)
    return [scatter("boxwood", v, f, mats, cols, leafy("box", .28, .34, .5)), core]


def fescue(rad, z, n=2600):
    k = 9; V, F, C = [], [], []
    for i in range(n):
        a, lean, ln = R.uniform(0, 2 * math.pi), abs(R.normal(.30, .30)), rad * R.uniform(1.0, 1.55); d = np.array([math.cos(a), math.sin(a), 0]); side = np.array([-d[1], d[0], 0]) * R.uniform(.0011, .0019) * (rad / .12) ** .5
        p = d * R.uniform(0, .22) * rad + (0, 0, z); th = lean * .5; c = np.array([.17, .30, .33]) * R.uniform(.45, 1.25) + np.array([.05, .05, 0]) * R.random(); b = len(V)
        for j in range(k):
            w = (1 - (j / (k - 1)) ** 2.2); V += [p - side * w, p + side * w]; C += [c * (.35 + .75 * j / k)] * 2
            th += lean * .27 + .035; p = p + (d * math.sin(th) + np.array([0, 0, math.cos(th)])) * ln / k
        F += [[b + 2 * j, b + 2 * j + 1, b + 2 * j + 3, b + 2 * j + 2] for j in range(k - 1)]
    return [mesh("fescue", np.array(V), F, leafy("grass", .30, .45, .35), True, np.array(C))]


def lavender(rad, z, n=130):
    V, F, C = [], [], []; bud, cols = [], []
    ico = [(0, 0, 1), (.8, 0, .2), (.25, .76, .2), (-.65, .47, .2), (-.65, -.47, .2), (.25, -.76, .2), (0, 0, -.7)]; icf = [[0, i, i % 5 + 1] for i in range(1, 6)] + [[6, i % 5 + 1, i] for i in range(1, 6)]
    def blade(p, th, lean, ln, d, c, w0, k=6):
        side = np.array([-d[1], d[0], 0]) * w0; b = len(V)
        for j in range(k):
            w = math.sin(math.pi * (.12 + .86 * j / (k - 1))) ** .6; V.extend([p - side * w, p + side * w]); C.extend([c * (.5 + .6 * j / k)] * 2)
            th += lean / k; p = p + (d * math.sin(th) + np.array([0, 0, math.cos(th)])) * ln / k
        F.extend([b + 2 * j, b + 2 * j + 1, b + 2 * j + 3, b + 2 * j + 2] for j in range(k - 1)); return p, th
    for _ in range(1500):
        a = R.uniform(0, 7); d = np.array([math.cos(a), math.sin(a), 0]); blade(d * R.uniform(0, .75) * rad + (0, 0, z + R.uniform(0, .55) * rad), R.uniform(.1, .9), R.uniform(0, .5), rad * R.uniform(.35, .60), d, np.array([.20, .27, .18]) * R.uniform(.5, 1.15), .0016)
    for _ in range(n):
        a = R.uniform(0, 7); d = np.array([math.cos(a), math.sin(a), 0]); q = R.random() ** .6
        p, th = blade(d * q * .45 * rad + (0, 0, z), q * .48, .10, rad * R.uniform(1.65, 2.2), d, np.array([.19, .25, .14]), .0011, 10)
        up = d * math.sin(th) + np.array([0, 0, math.cos(th)]); ln = rad * R.uniform(.42, .62)
        for w in range(9):
            for m in range(6):
                b = m * 1.047 + w * .5; fr = frame(up); o = fr[:, 0] * math.cos(b) + fr[:, 1] * math.sin(b)
                bud.append(place(p + up * ln * w / 9 + o * .0042 * (1 - .4 * w / 9), frame(o + up * .9), R.uniform(.0038, .0058) * (1 - .35 * w / 9)))
                cols.append(np.array([.23, .115, .52]) * R.uniform(.55, 1.3) + np.array([.03, .02, .05]) * R.random())
    return [mesh("lav", np.array(V), F, leafy("lavleaf", .3, .6, .2), True, np.array(C)), scatter("buds", ico, icf, bud, cols, leafy("lavbud", .25, .6, .25))]


# ---------- light, floor, camera ----------
def area(loc, target, size, power, color=(1, 1, 1), size_y=None):
    l = D.lights.new("a", "AREA"); l.energy, l.color, l.size = power, color, size
    if size_y: l.shape, l.size_y = "RECTANGLE", size_y
    o = D.objects.new("a", l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o


def camera(loc, target, lens, fstop=None, focus=None):
    c = D.cameras.new("c"); c.lens = lens; o = D.objects.new("c", c); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); bpy.context.scene.camera = o
    if fstop: c.dof.use_dof, c.dof.aperture_fstop, c.dof.focus_distance = True, fstop, focus
    return o


def world(v):
    w = D.worlds.new("w"); bpy.context.scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (v, v, v, 1)


def black_floor(rough=0.13):
    m = mat("floor", (0.0, 0.0, 0.0), rough, **{"Specular IOR Level": 0.34})[0]; return mesh("floor", [(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [[0, 1, 2, 3]], m, False)


def spare_floor(floor):
    """The lamps light the goods and leave the floor black, so the picture has no edge on a black page."""
    c = D.collections.new("floor only"); c.objects.link(floor); c.collection_objects[0].light_linking.link_state = "EXCLUDE"
    for o in D.objects:
        if o.type == "LIGHT": o.light_linking.receiver_collection = c


def glow(x, y, z, w, h, power):
    """A soft purple card behind a bottle, brightest in the middle. It is seen only through the liquid."""
    m = D.materials.new("glow"); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear()
    out, em, g, co, mp = (nt.nodes.new("ShaderNode" + n) for n in ("OutputMaterial", "Emission", "TexGradient", "TexCoord", "Mapping"))
    g.gradient_type = "SPHERICAL"; mp.inputs["Scale"].default_value = (1.7 / w, 1, 1.7 / h)
    r = ramp(nt, g.outputs["Fac"], [(0.0, (.020, .002, .050)), (0.45, (.34, .040, .44)), (1.0, (.92, .24, 1.0))])
    nt.links.new(co.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], g.inputs["Vector"])
    nt.links.new(r.outputs["Color"], em.inputs["Color"]); em.inputs["Strength"].default_value = power; nt.links.new(em.outputs[0], out.inputs["Surface"])
    o = mesh("glow", [(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], [[0, 1, 2, 3]], m, False); o.location = (x, y, z)
    o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_shadow = False; return o


def dark_studio(c=(0, 0, .3), s=1.0, k=1.0):
    """Two long strips behind for the edges, one wide soft light above, a breath of fill in front."""
    world(0.0); floor = black_floor(); x, y, z = c
    area((x - 1.9 * s, y + 1.5 * s, z + 1.1 * s), c, 2.4 * s, 95 * k * s * s, (.93, .96, 1), .5 * s)
    area((x + 1.9 * s, y + 1.5 * s, z + 1.1 * s), c, 2.4 * s, 95 * k * s * s, (1, .965, .93), .5 * s)
    area((x, y + .2 * s, z + 2.3 * s), c, 2.0 * s, 62 * k * s * s, (1, 1, 1), 1.2 * s)
    area((x - 1.0 * s, y - 2.6 * s, z + 1.0 * s), c, 1.6 * s, 34 * k * s * s, (1, 1, 1))
    for side in (-1, 1):
        area((x + side * 2.3 * s, y - .35 * s, z * .9), (x, y, z * .7), 1.5 * s, 46 * k * s * s, (.96, .98, 1), .8 * s)
    spare_floor(floor)


def catcher():
    f = mesh("floor", [(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [[0, 1, 2, 3]], mat("f", (.9, .9, .9), .9)[0], False); f.is_shadow_catcher = True; return f


def light_studio(c=(0, 0, .2), s=1.0, k=1.0):
    world(.62); catcher(); x, y, z = c
    area((x - 1.5 * s, y - 1.0 * s, z + 2.0 * s), c, 1.5 * s, 62 * k * s * s, (1, .985, .965))
    area((x + 2.0 * s, y + .8 * s, z + 1.3 * s), c, 1.6 * s, 34 * k * s * s, (.95, .97, 1), .7 * s)


# ---------- shots ----------
def pick(obs, *a, **k): return group(obs, *a, **k)


def tree_on(obs, z):
    for o in obs: o.location.z += z
    return obs


def rows(make, cols, n, gap, deep, turn=True):
    """The number of pots the customer asked for: one is modelled, the rest are the same pot turned a little."""
    first = make(); back = math.ceil(n / cols)
    for i in range(n):
        r, c = divmod(i, cols); x, y = (c - (cols - 1) / 2) * gap + R.normal(0, gap * .012), (r - (back - 1) / 2) * deep + R.normal(0, gap * .012)
        obs = first if i == 0 else [o.copy() for o in first]
        if i:
            for o in obs: bpy.context.collection.objects.link(o)
        group(obs, (x, y, 0), R.uniform(0, 6.3) if turn else 0)


def lineup():
    """The first picture: everything a small wholesaler ships, in one row, each thing over its own item code."""
    dark_studio((0, 0, .35), 1.25, 1.0)
    pick(carton(), (-1.36, .02, 0), .50); pick(pot(.175, .175) + lavender(.125, .16), (-.985, -.08, 0)); pick(pot(.24, .235) + fescue(.18, .215), (-.615, -.04, 0))
    pick(crate() + tree_on(maple(1.24, 1.0, 12000), .44), (0, .22, 0), .22)
    pick(pot(.28, .27) + boxwood(.175, .41), (.63, -.02, 0)); pick(jug(), (1.0, -.05, 0), .36); pick(gloves(), (1.36, -.06, 0), -.30)
    glow(1.0, .12, .12, .30, .34, 2.2)
    camera((0, -6.2, .86), (0, 0, .62), 66)
    MARKS.update(carton=(-1.36, -.2, 0), lavender=(-.985, -.2, 0), fescue=(-.615, -.2, 0), maple=(0, -.2, 0), boxwood=(.63, -.2, 0), jug=(1.0, -.2, 0), gloves=(1.36, -.2, 0))


def phone():
    """The same row for a narrow screen: the tree behind, four things in front."""
    dark_studio((0, 0, .35), 1.15, 1.0)
    pick(crate() + tree_on(maple(1.06), .44), (0, .42, 0), .22)
    pick(carton(), (-.60, -.30, 0), .50, .92); pick(pot(.175, .175) + lavender(.125, .16), (-.20, -.42, 0)); pick(pot(.25, .24) + boxwood(.145, .355), (.20, -.38, 0)); pick(jug(), (.60, -.36, 0), .36)
    glow(.60, -.18, .12, .30, .34, 2.2)
    camera((0, -6.2, .95), (0, 0, .60), 121)
    MARKS.update(carton=(-.60, -.5, 0), lavender=(-.20, -.5, 0), boxwood=(.20, -.5, 0), jug=(.60, -.5, 0))


def lav12(): dark_studio((0, 0, .15), .85, 1.35); rows(lambda: pot(.165, .17) + lavender(.12, .155), 4, 12, .275, .33); camera((0, -3.5, 2.1), (0, 0, .15), 98)
def box6(): dark_studio((0, 0, .25), 1.0, 1.1); rows(lambda: pot(.28, .27) + boxwood(.175, .41), 3, 6, .46, .56); camera((0, -4.6, 2.3), (0, 0, .24), 98)
def fes20(): dark_studio((0, 0, .15), .95, 1.7); rows(lambda: pot(.165, .17) + fescue(.125, .155, 1500), 5, 20, .275, .275); camera((0, -4.2, 1.75), (0, 0, .11), 97)


def maples():
    """The question: both trees that could be the big one."""
    dark_studio((0, 0, .45), 1.35, 1.0)
    pick(pot(.43, .40) + tree_on(maple(.70, .95, 4600, 9), .35), (-.66, -.10, 0)); pick(crate() + tree_on(maple(1.02), .44), (.46, .15, 0), .30); camera((-.07, -6.6, 1.0), (-.07, 0, .60), 78)


def solo(seed=12):
    """The last picture: the tree somebody had to ask about."""
    dark_studio((0, 0, .55), 1.25, .85); pick(crate() + tree_on(maple(1.24, 1.05, 12000, seed), .44), (0, 0, 0), .22); camera((0, -6.4, .80), (0, 0, .70), 62)


def purple():
    """Three things that could be “the purple stuff”."""
    dark_studio((0, 0, .14), .42, .62)
    glow(.01, .20, .12, .30, .34, 2.0); glow(-.225, .10, .08, .15, .22, 2.0)
    pick(jug(), (0, .02, 0), .30); pick(spray(), (-.225, -.03, 0), .5); pick(gloves(), (.265, -.03, 0), -.38)
    camera((0, -1.95, .235), (0, 0, .125), 70)


def sizes():
    light_studio((0, 0, .2), 1.1); pick(pot(.43, .40), (-.42, 0, 0)); pick(crate(), (.40, .06, 0), .34); camera((.06, -4.3, 1.12), (.06, 0, .225), 82)


def pot15(): light_studio(); pick(pot(.43, .40), (0, 0, 0)); camera((0, -3.1, 1.02), (0, 0, .195), 105)
def box24(): light_studio(); pick(crate(), (0, 0, 0), .5); camera((0, -3.7, 1.2), (0, 0, .235), 95)


def cartons():
    light_studio((0, 0, .2), 1.0); pick(carton(), (0, 0, 0), .62); pick(roll(), (.27, -.24, 0)); r2 = pick(roll(), (.27, -.24, .0484)); camera((.05, -2.5, .92), (.05, 0, .155), 85)


def range_():
    """Four containers, smallest first, for the nursery page."""
    light_studio((0, 0, .25), 1.5, 1.0)
    pick(pot(.165, .17) + lavender(.12, .155), (-1.02, -.08, 0)); pick(pot(.28, .27) + boxwood(.175, .41), (-.62, 0, 0)); pick(pot(.43, .40) + tree_on(maple(.70, .95, 4600, 9), .35), (-.06, .02, 0)); pick(crate() + tree_on(maple(1.02, 1.0, 9000), .44), (.80, .10, 0), .22)
    camera((.14, -7.6, 1.0), (.14, 0, .58), 72)


MARKS = {}
SHOTS = dict(lineup=(lineup, 1.9), phone=(phone, .95), lav12=(lav12, 1), box6=(box6, 1), fes20=(fes20, 1), maples=(maples, 1), solo=(solo, 2), purple=(purple, 1.6), sizes=(sizes, 1.6), pot15=(pot15, 1), box24=(box24, 1), cartons=(cartons, 1.45), range=(range_, 1.75))


def main():
    a = sys.argv[1:]; shot, out = a[0], a[1]; w = int(a[2]) if len(a) > 2 else 900; spp = int(a[3]) if len(a) > 3 else 32
    bpy.ops.wm.read_factory_settings(use_empty=True)
    fn, ratio = SHOTS[shot]; fn(*map(int, a[4:])); s = bpy.context.scene
    s.render.engine = "CYCLES"; s.cycles.device = "CPU"; s.cycles.samples = spp; s.cycles.use_denoising = True; s.cycles.denoiser = "OPENIMAGEDENOISE"; s.cycles.adaptive_threshold = .02
    s.cycles.max_bounces, s.cycles.transmission_bounces, s.cycles.transparent_max_bounces = 10, 10, 10; s.cycles.sample_clamp_indirect = 6; s.cycles.caustics_refractive = False; s.cycles.caustics_reflective = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, round(w / ratio), 100
    s.render.film_transparent = True
    s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Medium High Contrast"; s.view_settings.exposure = 0.0
    s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"; s.render.image_settings.color_depth = "16"; s.render.filepath = out
    if MARKS:
        from bpy_extras.object_utils import world_to_camera_view as at
        bpy.context.view_layer.update(); print("MARKS", {k: round(at(s, s.camera, Vector(v)).x * 100, 1) for k, v in MARKS.items()}, flush=True)
    bpy.ops.render.render(write_still=True)


main()
