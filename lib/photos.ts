// Every picture on the site, by name and width. File names carry a content hash, so they can be cached for good.
// The product pictures are our own: modelled and lit in scripts/sunlight.py, printed by scripts/prints.py, prepared by scripts/shots.py.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
  "bench": {
    avif: "/photos/bench-1024.bdf9faec.avif 1024w, /photos/bench-1600.e3f0fab3.avif 1600w, /photos/bench-2400.57507c56.avif 2400w",
    webp: "/photos/bench-1024.017064ba.webp 1024w, /photos/bench-1600.2a5c15bb.webp 1600w, /photos/bench-2400.8126ee33.webp 2400w",
    src: "/photos/bench-1600.2a5c15bb.webp", width: 2400, height: 1412,
  },
  "bench_phone": {
    avif: "/photos/bench_phone-480.11d83756.avif 480w, /photos/bench_phone-780.12a8deda.avif 780w, /photos/bench_phone-1200.1af91683.avif 1200w",
    webp: "/photos/bench_phone-480.5900f39d.webp 480w, /photos/bench_phone-780.61c43737.webp 780w, /photos/bench_phone-1200.c9d0c4bd.webp 1200w",
    src: "/photos/bench_phone-780.61c43737.webp", width: 1200, height: 2143,
  },
  "binder": {
    avif: "/photos/binder-140.4c29282d.avif 140w, /photos/binder-280.dcf946fe.avif 280w, /photos/binder-420.44ab8ca9.avif 420w",
    webp: "/photos/binder-140.50509113.webp 140w, /photos/binder-280.ed0197a2.webp 280w, /photos/binder-420.0a39830f.webp 420w",
    src: "/photos/binder-280.ed0197a2.webp", width: 420, height: 323,
  },
  "both": {
    avif: "/photos/both-420.58e8048b.avif 420w, /photos/both-760.86d2e0aa.avif 760w, /photos/both-1280.57718747.avif 1280w",
    webp: "/photos/both-420.40ba970e.webp 420w, /photos/both-760.47f0f807.webp 760w, /photos/both-1280.681bc53a.webp 1280w",
    src: "/photos/both-760.47f0f807.webp", width: 1280, height: 725,
  },
  "box24": {
    avif: "/photos/box24-120.2fce0ffc.avif 120w, /photos/box24-240.d0c38a8e.avif 240w, /photos/box24-400.8216865b.avif 400w",
    webp: "/photos/box24-120.fc604ae7.webp 120w, /photos/box24-240.bf2926ac.webp 240w, /photos/box24-400.26bb8719.webp 400w",
    src: "/photos/box24-240.bf2926ac.webp", width: 624, height: 624,
  },
  "cartons": {
    avif: "/photos/cartons-420.fff162fe.avif 420w, /photos/cartons-840.ce757db3.avif 840w, /photos/cartons-1280.7d12c739.avif 1280w",
    webp: "/photos/cartons-420.b7fca5f6.webp 420w, /photos/cartons-840.4f69c4ef.webp 840w, /photos/cartons-1280.86f4f7d2.webp 1280w",
    src: "/photos/cartons-840.4f69c4ef.webp", width: 1280, height: 593,
  },
  "day_after": {
    avif: "/photos/day_after-480.84975c4b.avif 480w, /photos/day_after-840.afe6b53b.avif 840w, /photos/day_after-1400.a04db536.avif 1400w",
    webp: "/photos/day_after-480.fcfff1c2.webp 480w, /photos/day_after-840.4a0a29d2.webp 840w, /photos/day_after-1400.5dfce030.webp 1400w",
    src: "/photos/day_after-840.4a0a29d2.webp", width: 1400, height: 1167,
  },
  "day_early": {
    avif: "/photos/day_early-480.334f3637.avif 480w, /photos/day_early-840.64107f86.avif 840w, /photos/day_early-1400.d45b5a4a.avif 1400w",
    webp: "/photos/day_early-480.bdef794f.webp 480w, /photos/day_early-840.d5e36867.webp 840w, /photos/day_early-1400.7b5bacc9.webp 1400w",
    src: "/photos/day_early-840.d5e36867.webp", width: 1400, height: 1167,
  },
  "day_evening": {
    avif: "/photos/day_evening-480.9a6e9a18.avif 480w, /photos/day_evening-840.e87caa89.avif 840w, /photos/day_evening-1400.8af46bfe.avif 1400w",
    webp: "/photos/day_evening-480.8ad4ff00.webp 480w, /photos/day_evening-840.0d2a40c5.webp 840w, /photos/day_evening-1400.92250717.webp 1400w",
    src: "/photos/day_evening-840.0d2a40c5.webp", width: 1400, height: 1167,
  },
  "day_late": {
    avif: "/photos/day_late-480.8e5914e1.avif 480w, /photos/day_late-840.0e9a79a8.avif 840w, /photos/day_late-1400.bd4ca5af.avif 1400w",
    webp: "/photos/day_late-480.9e9be821.webp 480w, /photos/day_late-840.7ee385ab.webp 840w, /photos/day_late-1400.2d3ffe8c.webp 1400w",
    src: "/photos/day_late-840.7ee385ab.webp", width: 1400, height: 1167,
  },
  "desk": {
    avif: "/photos/desk-480.557a6533.avif 480w, /photos/desk-840.0788659d.avif 840w, /photos/desk-1400.95e1f03e.avif 1400w",
    webp: "/photos/desk-480.7aaaa207.webp 480w, /photos/desk-840.d62a35ea.webp 840w, /photos/desk-1400.b4a55a18.webp 1400w",
    src: "/photos/desk-840.d62a35ea.webp", width: 1472, height: 903,
  },
  "dusk": {
    avif: "/photos/dusk-1024.5c1f1bf8.avif 1024w, /photos/dusk-1600.7857291f.avif 1600w, /photos/dusk-2400.45047e60.avif 2400w",
    webp: "/photos/dusk-1024.3c90994d.webp 1024w, /photos/dusk-1600.c733c89b.webp 1600w, /photos/dusk-2400.b68dc444.webp 2400w",
    src: "/photos/dusk-1600.c733c89b.webp", width: 2400, height: 923,
  },
  "dusk_phone": {
    avif: "/photos/dusk_phone-480.8c491996.avif 480w, /photos/dusk_phone-780.69016886.avif 780w, /photos/dusk_phone-1170.62a75718.avif 1170w",
    webp: "/photos/dusk_phone-480.22c130a5.webp 480w, /photos/dusk_phone-780.80ed7339.webp 780w, /photos/dusk_phone-1170.c75f9ecb.webp 1170w",
    src: "/photos/dusk_phone-780.80ed7339.webp", width: 1170, height: 780,
  },
  "eight": {
    avif: "/photos/eight-760.3839561e.avif 760w, /photos/eight-1280.81b87a79.avif 1280w, /photos/eight-2200.873c6d55.avif 2200w",
    webp: "/photos/eight-760.58598e0f.webp 760w, /photos/eight-1280.c0f30b4c.webp 1280w, /photos/eight-2200.4920beca.webp 2200w",
    src: "/photos/eight-1280.c0f30b4c.webp", width: 2200, height: 917,
  },
  "eight_phone": {
    avif: "/photos/eight_phone-480.0ac73904.avif 480w, /photos/eight_phone-780.94b6391b.avif 780w, /photos/eight_phone-1170.b682abc5.avif 1170w",
    webp: "/photos/eight_phone-480.9d2352f5.webp 480w, /photos/eight_phone-780.6a82ae1c.webp 780w, /photos/eight_phone-1170.b29413c6.webp 1170w",
    src: "/photos/eight_phone-780.6a82ae1c.webp", width: 1400, height: 1120,
  },
  "glove": {
    avif: "/photos/glove-120.cde52737.avif 120w, /photos/glove-240.124ed193.avif 240w, /photos/glove-400.8843718d.avif 400w",
    webp: "/photos/glove-120.f8331fdf.webp 120w, /photos/glove-240.5a31ca27.webp 240w, /photos/glove-400.4ae96892.webp 400w",
    src: "/photos/glove-240.5a31ca27.webp", width: 467, height: 467,
  },
  "hero": {
    avif: "/photos/hero-1024.ff2dcc78.avif 1024w, /photos/hero-1440.a09785e8.avif 1440w, /photos/hero-1920.5253ef87.avif 1920w, /photos/hero-2400.18a67cfd.avif 2400w",
    webp: "/photos/hero-1024.1e330d7b.webp 1024w, /photos/hero-1440.9581b0fb.webp 1440w, /photos/hero-1920.3451d512.webp 1920w, /photos/hero-2400.c42b4c2d.webp 2400w",
    src: "/photos/hero-1920.3451d512.webp", width: 2400, height: 1500,
  },
  "hero_loose": {
    avif: "/photos/hero_loose-1024.799a8cb2.avif 1024w, /photos/hero_loose-1440.034d754b.avif 1440w, /photos/hero_loose-1920.f1faf243.avif 1920w, /photos/hero_loose-2400.f217d4cb.avif 2400w",
    webp: "/photos/hero_loose-1024.b6879ce9.webp 1024w, /photos/hero_loose-1440.14f3ff11.webp 1440w, /photos/hero_loose-1920.796ff6d0.webp 1920w, /photos/hero_loose-2400.c6acf226.webp 2400w",
    src: "/photos/hero_loose-1920.796ff6d0.webp", width: 2400, height: 1500,
  },
  "hero_phone": {
    avif: "/photos/hero_phone-480.6f5c71da.avif 480w, /photos/hero_phone-780.a7f8f844.avif 780w, /photos/hero_phone-1170.19b36956.avif 1170w, /photos/hero_phone-1280.4cf84354.avif 1280w",
    webp: "/photos/hero_phone-480.075d29eb.webp 480w, /photos/hero_phone-780.5ac735ad.webp 780w, /photos/hero_phone-1170.6101149c.webp 1170w, /photos/hero_phone-1280.d02e858e.webp 1280w",
    src: "/photos/hero_phone-1170.6101149c.webp", width: 1280, height: 1280,
  },
  "hero_phone_loose": {
    avif: "/photos/hero_phone_loose-480.768a03c3.avif 480w, /photos/hero_phone_loose-780.c61edccc.avif 780w, /photos/hero_phone_loose-1170.f79be07e.avif 1170w, /photos/hero_phone_loose-1280.f949fc1d.avif 1280w",
    webp: "/photos/hero_phone_loose-480.ecc9d990.webp 480w, /photos/hero_phone_loose-780.739a349b.webp 780w, /photos/hero_phone_loose-1170.690949f3.webp 1170w, /photos/hero_phone_loose-1280.08f498e1.webp 1280w",
    src: "/photos/hero_phone_loose-1170.690949f3.webp", width: 1280, height: 1280,
  },
  "lav12": {
    avif: "/photos/lav12-420.4b6b04cd.avif 420w, /photos/lav12-760.4ba2da5e.avif 760w, /photos/lav12-1280.f44dcd96.avif 1280w",
    webp: "/photos/lav12-420.f5b1480e.webp 420w, /photos/lav12-760.0b6f641c.webp 760w, /photos/lav12-1280.42e8e5e8.webp 1280w",
    src: "/photos/lav12-760.0b6f641c.webp", width: 1280, height: 592,
  },
  "loop": {
    avif: "/photos/loop-160.697d03fe.avif 160w, /photos/loop-320.a7e33a07.avif 320w, /photos/loop-480.cbbfd500.avif 480w",
    webp: "/photos/loop-160.51d64076.webp 160w, /photos/loop-320.a47d3d9e.webp 320w, /photos/loop-480.2034a467.webp 480w",
    src: "/photos/loop-320.a47d3d9e.webp", width: 480, height: 369,
  },
  "neel-bhat": {
    avif: "/photos/neel-bhat-186.e945af10.avif 186w, /photos/neel-bhat-368.80677f24.avif 368w",
    webp: "/photos/neel-bhat-186.22b9a8e2.webp 186w, /photos/neel-bhat-368.85c73943.webp 368w",
    src: "/photos/neel-bhat.d9b7ff1e.jpg", width: 368, height: 460,
  },
  "pair": {
    avif: "/photos/pair-480.f5d6916f.avif 480w, /photos/pair-840.fe539d3b.avif 840w, /photos/pair-1200.31451e5e.avif 1200w",
    webp: "/photos/pair-480.4c6ca10a.webp 480w, /photos/pair-840.3995a660.webp 840w, /photos/pair-1200.497bbac7.webp 1200w",
    src: "/photos/pair-840.3995a660.webp", width: 1200, height: 774,
  },
  "pot15": {
    avif: "/photos/pot15-120.e808e62e.avif 120w, /photos/pot15-240.c994628c.avif 240w, /photos/pot15-400.862111c8.avif 400w",
    webp: "/photos/pot15-120.a44c69ba.webp 120w, /photos/pot15-240.cc42a4fe.webp 240w, /photos/pot15-400.aa66d467.webp 400w",
    src: "/photos/pot15-240.cc42a4fe.webp", width: 624, height: 624,
  },
  "range": {
    avif: "/photos/range-760.2b810738.avif 760w, /photos/range-1280.498286e0.avif 1280w, /photos/range-2200.a924f282.avif 2200w",
    webp: "/photos/range-760.3f52cc82.webp 760w, /photos/range-1280.1af71c9f.webp 1280w, /photos/range-2200.87dbbf86.webp 2200w",
    src: "/photos/range-1280.1af71c9f.webp", width: 2200, height: 1257,
  },
  "reels": {
    avif: "/photos/reels-480.8350a3ff.avif 480w, /photos/reels-840.b3822771.avif 840w, /photos/reels-1600.53b99832.avif 1600w",
    webp: "/photos/reels-480.4f305d3f.webp 480w, /photos/reels-840.8694ac10.webp 840w, /photos/reels-1600.8a03260d.webp 1600w",
    src: "/photos/reels-840.8694ac10.webp", width: 1600, height: 640,
  },
  "shelf": {
    avif: "/photos/shelf-480.e1ba7dbe.avif 480w, /photos/shelf-840.dcc00753.avif 840w, /photos/shelf-1100.836a968e.avif 1100w",
    webp: "/photos/shelf-480.a83a84c1.webp 480w, /photos/shelf-840.c6a10378.webp 840w, /photos/shelf-1100.3d2c79ba.webp 1100w",
    src: "/photos/shelf-840.c6a10378.webp", width: 1100, height: 399,
  },
  "shrubs": {
    avif: "/photos/shrubs-420.6f9b64ba.avif 420w, /photos/shrubs-760.dc400f69.avif 760w, /photos/shrubs-1280.f75027e0.avif 1280w",
    webp: "/photos/shrubs-420.9e324dae.webp 420w, /photos/shrubs-760.2df17243.webp 760w, /photos/shrubs-1280.f66ffca2.webp 1280w",
    src: "/photos/shrubs-760.2df17243.webp", width: 1280, height: 560,
  },
  "stock": {
    avif: "/photos/stock-480.cb93bdec.avif 480w, /photos/stock-840.96d15ec4.avif 840w, /photos/stock-1500.bd7fdf14.avif 1500w",
    webp: "/photos/stock-480.86574187.webp 480w, /photos/stock-840.99f7500b.webp 840w, /photos/stock-1500.44ed5927.webp 1500w",
    src: "/photos/stock-840.99f7500b.webp", width: 1500, height: 789,
  },
  "stock_two": {
    avif: "/photos/stock_two-480.b5672718.avif 480w, /photos/stock_two-840.2e6ccf4a.avif 840w, /photos/stock_two-1500.d650a91b.avif 1500w",
    webp: "/photos/stock_two-480.a19f9f90.webp 480w, /photos/stock_two-840.cc24b77f.webp 840w, /photos/stock_two-1500.a3cf5210.webp 1500w",
    src: "/photos/stock_two-840.cc24b77f.webp", width: 1500, height: 789,
  },
  "ten": {
    avif: "/photos/ten-420.1c86540f.avif 420w, /photos/ten-760.2b09d79f.avif 760w, /photos/ten-1100.b98f217e.avif 1100w",
    webp: "/photos/ten-420.bfbb24b5.webp 420w, /photos/ten-760.e65a601a.webp 760w, /photos/ten-1100.48fb6517.webp 1100w",
    src: "/photos/ten-760.e65a601a.webp", width: 1100, height: 514,
  },
  "ten_phone": {
    avif: "/photos/ten_phone-360.3be6b827.avif 360w, /photos/ten_phone-600.9efbb6d5.avif 600w, /photos/ten_phone-900.c072bd45.avif 900w",
    webp: "/photos/ten_phone-360.790af4c2.webp 360w, /photos/ten_phone-600.72a00b4c.webp 600w, /photos/ten_phone-900.47d0adff.webp 900w",
    src: "/photos/ten_phone-600.72a00b4c.webp", width: 1008, height: 403,
  },
} satisfies Record<string, Crop>;
