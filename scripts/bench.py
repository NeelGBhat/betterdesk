"""The opening of the home page: a packing bench by a window, early in the day. python scripts/bench.py <wide|phone> <folder> <frames> [width] [samples] [first] [step]
A customer's email leans on the goods it asks for: 300 boxes, which is twelve bundles of twenty-five, and two cases of tape. The light goes round, the camera comes a little closer,
and the last four bundles land. Every frame is worked out from one number between 0 and 1. python scripts/bench.py day <folder> 4 renders the same bench at four times of the day. python scripts/bench.py places writes lib/film/bench.ts: the camera and where things stand,
so that the page can put real words on the paper and on the goods. scripts/reel.py turns the frames into web files."""
import math, sys
from pathlib import Path
import numpy as np
import bpy
from mathutils import Vector
sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio as st
import sunlight as sl
from studio import box, bump, mat, noise, pick, ramp

smooth = lambda t: (lambda u: u * u * (3 - 2 * u))(min(1, max(0, t)))
K = .82                                  # One bundle of flat boxes, against its size in studio.py.
HIGH = .172 * K                          # And how much higher each one makes the stack.
FALL = [(.50 + .046 * i, .575 + .046 * i) for i in range(4)]  # When the last four land.
STILL = 8                                # Bundles that are there from the start.
# The scene has a clock of its own, and frames are closer together while something falls: (how far down the page, the scene's clock, which share of the frames).
# Nothing falls before the page has said that somebody approved the order (APPROVED in components/Bench.tsx).
PACE = ((0, 0, 0), (.76, .48, .36), (.99, .74, .984), (1, .75926, 1))
SHOTS = dict(
    wide=dict(ratio=1.7, lens=48, shift=-.200, eye=((0, -3.90, 1.26), (.05, -3.62, 1.22)), stacks=(.735, 1.235), paper=((.005, .175, 0), .12)),
    day=dict(ratio=1.2, lens=200, shift=-.80, eye=((.170, -3.45, .72),) * 2, stacks=(.735, 1.235), paper=((.005, .175, 0), .12)),
    phone=dict(ratio=.56, lens=101, shift=-.055, eye=((.04, -4.60, 1.30), (.04, -4.36, 1.27)), stacks=(.02, .50), paper=((-.30, -.16, 0), .16)),
)
# The same bench through a day: where the sun is (round, up), its strength and colour, and how much is still there to ship.
HOURS = (("early", -46, 25, 6.2, (1, .845, .60), 12), ("late", -14, 52, 5.6, (1, .93, .80), 12), ("after", 24, 38, 5.8, (1, .89, .70), 6), ("evening", 44, 15, 5.6, (1, .70, .38), 0))
LEAN, LOW, SHEET, BOARD = 77, .078, (.216, .206), .332  # The clipboard’s lean in degrees, where the paper starts on it, the paper’s size, and how tall the board is.


def link(o): bpy.context.collection.objects.link(o); return o
def empty(name, loc=(0, 0, 0)): e = link(bpy.data.objects.new(name, None)); e.location = loc; return e


def oak():
    m, nt, b = mat("oak", rough=.46, **{"Specular IOR Level": .35}); n = noise(nt, 7, 10, (.55, 9, 9), .6); n.inputs["Distortion"].default_value = .8
    nt.links.new(ramp(nt, n.outputs["Fac"], [(.28, (.30, .165, .078)), (.55, (.46, .28, .145)), (.78, (.56, .37, .20))]).outputs["Color"], b.inputs["Base Color"]); bump(nt, b, n.outputs["Fac"], .16, .001); return m


def kraft(loc, rad, h):
    """A roll of brown paper, on its end."""
    m, nt, b = mat("kraft", rough=.80, **{"Specular IOR Level": .2}); n = noise(nt, 30, 8, (1, 1, .12), .6)
    nt.links.new(ramp(nt, n.outputs["Fac"], [(.3, (.50, .315, .165)), (.7, (.60, .395, .215))]).outputs["Color"], b.inputs["Base Color"]); bump(nt, b, noise(nt, 14, 5, (1, 1, .2)).outputs["Fac"], .25, .002)
    o = st.lathe("kraft", [(.030, 0), (rad - .001, 0), (rad, .001), (rad, h - .001), (rad - .001, h), (.030, h), (.030, 0)], m, 160); core = st.lathe("core", [(.0305, h + .004), (.026, h + .004), (.026, .1)], mat("core", (.50, .32, .17), .85)[0], 64); pick([o, core], loc, .4)


def clipboard(loc, turn):
    """The email, printed, on a clipboard that leans against the goods. Half a page, and blank here: the page writes on it."""
    e = empty("lean", loc); w, h = SHEET; b = box("clipboard", (w + .024, BOARD, .0032), (0, BOARD / 2, -.0018), mat("hard", (.235, .120, .052), .5)[0], .0014); s = box("sheet", (w, h, .0006), (0, LOW + h / 2, .0003), mat("sheet", (.95, .90, .80), .82)[0], .0001); obs = [b, s]
    for c in st.clip(): c.location.y += LOW + h + .027; c.location.z += .001; obs.append(c)
    for o in obs: o.parent = e
    e.rotation_euler = (math.radians(LEAN), 0, turn)


class Scene:
    def __init__(self, kind):
        self.at_, phone, r = SHOTS[kind], kind == "phone", np.random.default_rng(5); sl.sky(.98, (1, .905, .74)); X = self.at_["stacks"]
        wall, nt, b = mat("wall", (.88, .775, .60), .92, **{"Specular IOR Level": .1}); bump(nt, b, noise(nt, 9, 8, None, .7).outputs["Fac"], .10, .004)
        box("wall", (16, .1, 9), (0, 1.02, 2.4), wall, 0); box("bench", (16, 4.2, .06), (0, -1.08, -.03), oak(), .006); self.sun = sl.sun(0, 0, 6.2, .50, (1, .845, .60))
        # The window itself is outside the picture. Its frame is there for the shade it throws.
        self.window = empty("window"); dark = mat("dark", (.2, .12, .07), .8)[0]
        def bar(w, h, x, y): q = box("bar", (w, h, .04), (x, y, 0), dark, 0); q.parent = self.window; q.visible_camera = False
        for x in range(-5, 6): bar(.052, 6.2, x * .74, 0)
        for y in range(-3, 4): bar(8, .052, 0, y * .88)
        # The goods.
        self.pile = []
        for a in range(2):
            for i in range(6): self.pile.append(pick(st.strapped(a * 6 + i), (X[a] + r.normal(0, .005), .47 + r.normal(0, .006) - .02 * a, i * HIGH), .03 - .07 * a + r.normal(0, .011), K))
        self.home = [e.location.copy() for e in self.pile]; self.turn = [e.rotation_euler.z for e in self.pile]
        if phone: pick(st.ship(seed=2), (-.36, .10, 0), .24, .80); pick(st.ship(seed=9), (-.37, .11, .244), -.12, .80); pick(st.tape_roll(), (.16, -.12, 0), .5); pick(st.tape_roll(), (.35, -.20, 0), 2.1)
        else:
            kraft((.020, .50, 0), .105, .60); self.cartons = [pick(st.ship(seed=2), (.285, .27, 0), .24, .84), pick(st.ship(seed=9), (.272, .285, .2565), -.12, .84)]; pick(st.tape_roll(), (.50, -.10, 0), .5, 1.05); pick(st.tape_roll(), (.665, -.20, 0), 2.1, 1.05)
            for i in range(2): pick(st.gloves(False), (1.12 + .012 * i, -.06, i * .122), -.30 + .06 * i, .95)
        clipboard(*self.at_["paper"]); c = bpy.data.cameras.new("c"); c.sensor_width, c.sensor_fit, c.lens, c.shift_y = 36, "HORIZONTAL", self.at_["lens"], self.at_["shift"]; self.cam = link(bpy.data.objects.new("c", c)); self.cam.rotation_euler = (math.pi / 2, 0, 0); bpy.context.scene.camera = self.cam

    def hour(self, az, el, power, colour, left):
        az, el = math.radians(az), math.radians(el); u = Vector((math.cos(el) * -math.sin(az), -math.cos(el) * math.cos(az), math.sin(el))); self.sun.rotation_euler = u.to_track_quat("Z", "Y").to_euler(); self.sun.data.energy, self.sun.data.color = power, colour
        self.window.location = Vector((.70, .98, .70)) + u * 3.4; self.window.rotation_euler = u.to_track_quat("Z", "Y").to_euler(); a = self.at_["eye"][0]; self.cam.location = a
        # What has shipped is gone: the right-hand stack first, then the left one. The clipboard leans on the cartons, so those stay.
        for i, e in enumerate(self.pile):
            for o in e.children: o.hide_render = i >= left

    def at(self, p):
        # It gets later: the sun climbs and goes round, and the shape of the window slides over the wall and the goods.
        az, el = math.radians(-46 + 14 * p), math.radians(25 + 7 * p); u = Vector((math.cos(el) * -math.sin(az), -math.cos(el) * math.cos(az), math.sin(el))); self.sun.rotation_euler = u.to_track_quat("Z", "Y").to_euler()
        v = Vector((.85, -.62, .52)).normalized(); self.window.location = Vector((.10, .98, .88)) + v * 3.4; self.window.rotation_euler = self.window.location.normalized().to_track_quat("Z", "Y").to_euler()
        # The camera stays level, so upright things stay upright, and comes closer.
        a, b = self.at_["eye"]; self.cam.location = Vector(a).lerp(Vector(b), smooth(p))
        for (t0, t1), e, home, turn in zip(FALL, self.pile[STILL:], self.home[STILL:], self.turn[STILL:]):
            q = (p - t0) / (t1 - t0); drop = 1 - min(1, max(0, q)) ** 2; e.location = home + Vector((0, 0, .95 * drop)); e.rotation_euler.z = turn + .05 * drop
            for o in e.children: o.hide_render = q <= 0


def when(s):
    """What the scene's clock says in a frame, from its share of the frames."""
    return float(np.interp(s, [c for _, _, c in PACE], [b for _, b, _ in PACE]))


def corners(s, w, h):
    """Where the four corners of the paper are in the first picture, in its dots."""
    (px, py, pz), turn = s["paper"]; e, lean, out = s["eye"][0], math.radians(LEAN), []
    for x, up in ((-SHEET[0] / 2, LOW + SHEET[1]), (SHEET[0] / 2, LOW + SHEET[1]), (SHEET[0] / 2, LOW), (-SHEET[0] / 2, LOW)):
        b = up * math.cos(lean); X, Y, Z = px + x * math.cos(turn) - b * math.sin(turn), py + x * math.sin(turn) + b * math.cos(turn), pz + up * math.sin(lean); f = s["lens"] / 36 * w / (Y - e[1])
        out.append((w / 2 + f * (X - e[0]), h / 2 + s["shift"] * w - f * (Z - e[2])))
    return out


def places():
    """What the page needs to know to write on the picture: the camera, the sheet, and a point on each of the two items."""
    out = {}
    for k, s in ((k, SHOTS[k]) for k in ("wide", "phone")):
        a, b = s["stacks"]; loc, turn = s["paper"]; top = 6 * HIGH
        out[k] = f"""{{ ratio: {s['ratio']}, lens: {s['lens'] / 36:.5f}, shift: {s['shift']}, eye: {[list(e) for e in s['eye']]}, paper: {{ at: {list(loc)}, turn: {turn}, lean: {math.radians(LEAN):.5f}, low: {LOW}, size: {list(SHEET)} }}, tape: {[.285, .12, .40] if k == 'wide' else [-.36, -.02, .38]}, boxes: {[round((a + b) / 2, 3), .30, round(top, 3)]} }}"""
    f = Path(__file__).resolve().parent.parent / "lib/film/bench.ts"
    f.write_text("// Written by scripts/bench.py places. The camera of the opening and where things stand in it, in metres.\nexport type Shot = { ratio: number; /** In widths of the picture. */ lens: number; shift: number; eye: number[][]; paper: { at: number[]; turn: number; lean: number; low: number; size: number[] }; tape: number[]; boxes: number[] };\n"
                 + "export const SHOTS: { wide: Shot; phone: Shot } = {\n" + "".join(f"  {k}: {v},\n" for k, v in out.items()) + "};\n/** How far down the run, what the scene's own clock says there, and which share of the frames belongs to it. */\nexport const PACE = " + str([list(p) for p in PACE]) + ";\n")


def main():
    if sys.argv[1] == "places": return places()
    kind, out, n = sys.argv[1], Path(sys.argv[2]), int(sys.argv[3]); w = int(sys.argv[4]) if len(sys.argv) > 4 else 480; spp = int(sys.argv[5]) if len(sys.argv) > 5 else 16; first = int(sys.argv[6]) if len(sys.argv) > 6 else 0; step = int(sys.argv[7]) if len(sys.argv) > 7 else 1
    out.mkdir(parents=True, exist_ok=True); HERE = HOURS if kind == "day" else (); bpy.ops.wm.read_factory_settings(use_empty=True); s = Scene(kind); bpy.context.scene.render.use_persistent_data = True
    for name, *how in HERE: s.hour(*how); sl.render(out / f"day-{name}.png", w, SHOTS[kind]["ratio"], spp, exposure=.22, bounces=5); print("FRAME", name, flush=True)
    for i in range(first, 0 if HERE else n, step):
        f = out / f"{kind}-{i:03}.png"
        if f.exists(): continue
        s.at(when(i / (n - 1))); sl.render(f, w, SHOTS[kind]["ratio"], spp, exposure=.22, bounces=5); print("FRAME", i, flush=True)


if __name__ == "__main__":
    main()
