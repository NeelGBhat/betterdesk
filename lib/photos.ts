// Every picture on the site, by name and width. File names carry a content hash, so they can be cached for good.
// The product pictures are our own: modelled and lit in scripts/sunlight.py, printed by scripts/prints.py, prepared by scripts/shots.py.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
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
  "lane": {
    avif: "/photos/lane-1024.63cc429f.avif 1024w, /photos/lane-1600.5288defb.avif 1600w, /photos/lane-2400.ddc5469c.avif 2400w",
    webp: "/photos/lane-1024.3d9394c4.webp 1024w, /photos/lane-1600.5595e886.webp 1600w, /photos/lane-2400.eab7e10e.webp 2400w",
    src: "/photos/lane-1600.5595e886.webp", width: 2400, height: 1143,
  },
  "lane_phone": {
    avif: "/photos/lane_phone-480.c3c4c599.avif 480w, /photos/lane_phone-780.035a11bb.avif 780w, /photos/lane_phone-1170.e006aabd.avif 1170w",
    webp: "/photos/lane_phone-480.9244cbff.webp 480w, /photos/lane_phone-780.9f1b9f0e.webp 780w, /photos/lane_phone-1170.1f29e797.webp 1170w",
    src: "/photos/lane_phone-780.9f1b9f0e.webp", width: 1170, height: 1427,
  },
  "lav12": {
    avif: "/photos/lav12-420.4b6b04cd.avif 420w, /photos/lav12-760.4ba2da5e.avif 760w, /photos/lav12-1280.f44dcd96.avif 1280w",
    webp: "/photos/lav12-420.f5b1480e.webp 420w, /photos/lav12-760.0b6f641c.webp 760w, /photos/lav12-1280.42e8e5e8.webp 1280w",
    src: "/photos/lav12-760.0b6f641c.webp", width: 1280, height: 592,
  },
  "leaf": {
    avif: "/photos/leaf-80.3a338f54.avif 80w, /photos/leaf-160.f7648aa6.avif 160w, /photos/leaf-240.f2251f9f.avif 240w",
    webp: "/photos/leaf-80.fa6a3fb9.webp 80w, /photos/leaf-160.9335b99f.webp 160w, /photos/leaf-240.983b14fe.webp 240w",
    src: "/photos/leaf-160.9335b99f.webp", width: 359, height: 269,
  },
  "neel-bhat": {
    avif: "/photos/neel-bhat-186.e945af10.avif 186w, /photos/neel-bhat-368.80677f24.avif 368w",
    webp: "/photos/neel-bhat-186.22b9a8e2.webp 186w, /photos/neel-bhat-368.85c73943.webp 368w",
    src: "/photos/neel-bhat.d9b7ff1e.jpg", width: 368, height: 460,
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
  "shrubs": {
    avif: "/photos/shrubs-420.6f9b64ba.avif 420w, /photos/shrubs-760.dc400f69.avif 760w, /photos/shrubs-1280.f75027e0.avif 1280w",
    webp: "/photos/shrubs-420.9e324dae.webp 420w, /photos/shrubs-760.2df17243.webp 760w, /photos/shrubs-1280.f66ffca2.webp 1280w",
    src: "/photos/shrubs-760.2df17243.webp", width: 1280, height: 560,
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
