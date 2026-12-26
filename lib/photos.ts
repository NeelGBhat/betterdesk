// Every picture on the site, by name and width. File names carry a content hash, so they can be cached for good.
// The product pictures are our own: modelled and lit in scripts/sunlight.py, printed by scripts/prints.py, prepared by scripts/shots.py.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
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
    avif: "/photos/cartons-420.3ba4f691.avif 420w, /photos/cartons-840.46750705.avif 840w, /photos/cartons-1280.7b74e794.avif 1280w",
    webp: "/photos/cartons-420.b84d83a6.webp 420w, /photos/cartons-840.22aa6abd.webp 840w, /photos/cartons-1280.0b5aae95.webp 1280w",
    src: "/photos/cartons-840.22aa6abd.webp", width: 1280, height: 593,
  },
  "desk": {
    avif: "/photos/desk-480.cc2411db.avif 480w, /photos/desk-840.1c4d521d.avif 840w, /photos/desk-1400.71a7b200.avif 1400w",
    webp: "/photos/desk-480.0441909b.webp 480w, /photos/desk-840.7be7230c.webp 840w, /photos/desk-1400.57bfc6ca.webp 1400w",
    src: "/photos/desk-840.7be7230c.webp", width: 1472, height: 903,
  },
  "down": {
    avif: "/photos/down-760.08896b3f.avif 760w, /photos/down-1280.e732dab5.avif 1280w, /photos/down-2000.5e454125.avif 2000w",
    webp: "/photos/down-760.9fd6d361.webp 760w, /photos/down-1280.06790870.webp 1280w, /photos/down-2000.4bcb011f.webp 2000w",
    src: "/photos/down-1280.06790870.webp", width: 2000, height: 1481,
  },
  "down_phone": {
    avif: "/photos/down_phone-480.09351597.avif 480w, /photos/down_phone-780.6e36e7ec.avif 780w, /photos/down_phone-1200.01abdda1.avif 1200w",
    webp: "/photos/down_phone-480.f77982b8.webp 480w, /photos/down_phone-780.49103ad4.webp 780w, /photos/down_phone-1200.69f0d71a.webp 1200w",
    src: "/photos/down_phone-780.49103ad4.webp", width: 1200, height: 938,
  },
  "down_phone_shade": {
    avif: "/photos/down_phone_shade-130.3d4655ed.avif 130w, /photos/down_phone_shade-210.11bc44c4.avif 210w, /photos/down_phone_shade-320.3f065241.avif 320w",
    webp: "/photos/down_phone_shade-130.2e940a7f.webp 130w, /photos/down_phone_shade-210.74022ed7.webp 210w, /photos/down_phone_shade-320.5dbc4aac.webp 320w",
    src: "/photos/down_phone_shade-210.74022ed7.webp", width: 624, height: 581,
  },
  "down_phone_two": {
    avif: "/photos/down_phone_two-260.209c2824.avif 260w, /photos/down_phone_two-420.00b34a86.avif 420w, /photos/down_phone_two-624.d9538498.avif 624w",
    webp: "/photos/down_phone_two-260.df7f9fb3.webp 260w, /photos/down_phone_two-420.5e1096b6.webp 420w, /photos/down_phone_two-624.7ec98b15.webp 624w",
    src: "/photos/down_phone_two-420.5e1096b6.webp", width: 624, height: 581,
  },
  "down_shade": {
    avif: "/photos/down_shade-190.80966f96.avif 190w, /photos/down_shade-320.cc16abd3.avif 320w, /photos/down_shade-500.d4405baf.avif 500w",
    webp: "/photos/down_shade-190.26594553.webp 190w, /photos/down_shade-320.dfb35150.webp 320w, /photos/down_shade-500.bed2e3d9.webp 500w",
    src: "/photos/down_shade-320.dfb35150.webp", width: 1000, height: 830,
  },
  "down_two": {
    avif: "/photos/down_two-380.36b7fa26.avif 380w, /photos/down_two-640.c12a28c3.avif 640w, /photos/down_two-1000.95f31e4c.avif 1000w",
    webp: "/photos/down_two-380.8b5d7f2d.webp 380w, /photos/down_two-640.87636d38.webp 640w, /photos/down_two-1000.a53a7dd7.webp 1000w",
    src: "/photos/down_two-640.87636d38.webp", width: 1000, height: 830,
  },
  "dusk": {
    avif: "/photos/dusk-1024.af8bff0c.avif 1024w, /photos/dusk-1600.46eaa62f.avif 1600w, /photos/dusk-2400.ffc129ea.avif 2400w",
    webp: "/photos/dusk-1024.d21531a4.webp 1024w, /photos/dusk-1600.c75ffb4e.webp 1600w, /photos/dusk-2400.15137127.webp 2400w",
    src: "/photos/dusk-1600.c75ffb4e.webp", width: 2400, height: 923,
  },
  "dusk_phone": {
    avif: "/photos/dusk_phone-480.4efe612b.avif 480w, /photos/dusk_phone-780.e9f940d9.avif 780w, /photos/dusk_phone-1170.9011c5a9.avif 1170w",
    webp: "/photos/dusk_phone-480.50492261.webp 480w, /photos/dusk_phone-780.756f47dd.webp 780w, /photos/dusk_phone-1170.3eba2279.webp 1170w",
    src: "/photos/dusk_phone-780.756f47dd.webp", width: 1200, height: 800,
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
    avif: "/photos/pair-480.81d60dcd.avif 480w, /photos/pair-840.e9f0da58.avif 840w, /photos/pair-1200.90028a84.avif 1200w",
    webp: "/photos/pair-480.37dba596.webp 480w, /photos/pair-840.0312a8e2.webp 840w, /photos/pair-1200.b10791ea.webp 1200w",
    src: "/photos/pair-840.0312a8e2.webp", width: 1200, height: 774,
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
    avif: "/photos/stock-480.3910328e.avif 480w, /photos/stock-840.3b89dec6.avif 840w, /photos/stock-1500.86036d5b.avif 1500w",
    webp: "/photos/stock-480.72e73f7a.webp 480w, /photos/stock-840.470fb49e.webp 840w, /photos/stock-1500.73b69e82.webp 1500w",
    src: "/photos/stock-840.470fb49e.webp", width: 1500, height: 789,
  },
  "stock_two": {
    avif: "/photos/stock_two-480.109d977d.avif 480w, /photos/stock_two-840.06f45400.avif 840w, /photos/stock_two-1500.b785eb4c.avif 1500w",
    webp: "/photos/stock_two-480.5a231957.webp 480w, /photos/stock_two-840.e0bea2ac.webp 840w, /photos/stock_two-1500.1715523c.webp 1500w",
    src: "/photos/stock_two-840.e0bea2ac.webp", width: 1500, height: 789,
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
