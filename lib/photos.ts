// Every picture on the site, by name and width. File names carry a content hash, so they can be cached for good.
// The product pictures are our own: modelled and lit in scripts/studio.py, prepared by scripts/shots.py.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
  "box24": {
    avif: "/photos/box24-200.8cd48f6b.avif 200w, /photos/box24-380.a1c4b6ab.avif 380w",
    webp: "/photos/box24-200.9a274a61.webp 200w, /photos/box24-380.970d5c98.webp 380w",
    src: "/photos/box24-380.970d5c98.webp", width: 380, height: 381,
  },
  "box6": {
    avif: "/photos/box6-420.b11d0740.avif 420w, /photos/box6-760.41588548.avif 760w, /photos/box6-1040.859dc883.avif 1040w",
    webp: "/photos/box6-420.40385d33.webp 420w, /photos/box6-760.22f663cf.webp 760w, /photos/box6-1040.38913acb.webp 1040w",
    src: "/photos/box6-760.22f663cf.webp", width: 1040, height: 1040,
  },
  "cartons": {
    avif: "/photos/cartons-420.064ad602.avif 420w, /photos/cartons-840.4c6985c1.avif 840w, /photos/cartons-888.ffd03054.avif 888w",
    webp: "/photos/cartons-420.7a634254.webp 420w, /photos/cartons-840.522eaf07.webp 840w, /photos/cartons-888.4bade67f.webp 888w",
    src: "/photos/cartons-840.522eaf07.webp", width: 888, height: 646,
  },
  "fes20": {
    avif: "/photos/fes20-420.9dbcf0d7.avif 420w, /photos/fes20-760.940c46a5.avif 760w, /photos/fes20-1040.7c3112bc.avif 1040w",
    webp: "/photos/fes20-420.e571f062.webp 420w, /photos/fes20-760.9824e512.webp 760w, /photos/fes20-1040.32582bc9.webp 1040w",
    src: "/photos/fes20-760.9824e512.webp", width: 1040, height: 1040,
  },
  "lav12": {
    avif: "/photos/lav12-420.78276109.avif 420w, /photos/lav12-760.4862502b.avif 760w, /photos/lav12-1040.f21d8cbc.avif 1040w",
    webp: "/photos/lav12-420.97ee6333.webp 420w, /photos/lav12-760.1a2180ce.webp 760w, /photos/lav12-1040.f5d1dc8d.webp 1040w",
    src: "/photos/lav12-760.1a2180ce.webp", width: 1040, height: 1040,
  },
  "lineup": {
    avif: "/photos/lineup-780.713a090b.avif 780w, /photos/lineup-1180.a1945ef7.avif 1180w, /photos/lineup-1600.86eb075d.avif 1600w, /photos/lineup-2400.eabc914b.avif 2400w",
    webp: "/photos/lineup-780.2d5df4d6.webp 780w, /photos/lineup-1180.f98d472e.webp 1180w, /photos/lineup-1600.0b409c83.webp 1600w, /photos/lineup-2400.77b69f62.webp 2400w",
    src: "/photos/lineup-1600.0b409c83.webp", width: 2400, height: 1263,
  },
  "maples": {
    avif: "/photos/maples-420.6d9560d3.avif 420w, /photos/maples-760.b1ca7590.avif 760w, /photos/maples-1200.85616b99.avif 1200w",
    webp: "/photos/maples-420.fdb89f0a.webp 420w, /photos/maples-760.e8773a70.webp 760w, /photos/maples-1200.a2334f1e.webp 1200w",
    src: "/photos/maples-760.e8773a70.webp", width: 1200, height: 1200,
  },
  "neel-bhat": {
    avif: "/photos/neel-bhat-186.e945af10.avif 186w, /photos/neel-bhat-368.80677f24.avif 368w",
    webp: "/photos/neel-bhat-186.22b9a8e2.webp 186w, /photos/neel-bhat-368.85c73943.webp 368w",
    src: "/photos/neel-bhat.d9b7ff1e.jpg", width: 368, height: 460,
  },
  "phone": {
    avif: "/photos/phone-420.c79fc01d.avif 420w, /photos/phone-780.64b14537.avif 780w, /photos/phone-1040.322f77db.avif 1040w",
    webp: "/photos/phone-420.62c326bd.webp 420w, /photos/phone-780.a3dc4d64.webp 780w, /photos/phone-1040.702b4ecb.webp 1040w",
    src: "/photos/phone-780.a3dc4d64.webp", width: 1040, height: 1095,
  },
  "pot15": {
    avif: "/photos/pot15-200.a85f69e4.avif 200w, /photos/pot15-314.0de6d67f.avif 314w",
    webp: "/photos/pot15-200.95e991a8.webp 200w, /photos/pot15-314.25cf9054.webp 314w",
    src: "/photos/pot15-314.25cf9054.webp", width: 314, height: 314,
  },
  "purple": {
    avif: "/photos/purple-760.d8f5e2d9.avif 760w, /photos/purple-1280.80438850.avif 1280w, /photos/purple-2200.d7d5b0b1.avif 2200w",
    webp: "/photos/purple-760.d37cb121.webp 760w, /photos/purple-1280.9746a381.webp 1280w, /photos/purple-2200.6d266ced.webp 2200w",
    src: "/photos/purple-1280.9746a381.webp", width: 2200, height: 1210,
  },
  "range": {
    avif: "/photos/range-760.36194323.avif 760w, /photos/range-1280.be4b874e.avif 1280w, /photos/range-2200.4dbaba48.avif 2200w",
    webp: "/photos/range-760.42f51d68.webp 760w, /photos/range-1280.fee8cf89.webp 1280w, /photos/range-2200.d2aab0d2.webp 2200w",
    src: "/photos/range-1280.fee8cf89.webp", width: 2200, height: 1106,
  },
  "solo": {
    avif: "/photos/solo-760.0900f313.avif 760w, /photos/solo-1280.41f1425e.avif 1280w, /photos/solo-2200.feaf9c33.avif 2200w",
    webp: "/photos/solo-760.6534ed10.webp 760w, /photos/solo-1280.ffac97fd.webp 1280w, /photos/solo-2200.44096629.webp 2200w",
    src: "/photos/solo-1280.ffac97fd.webp", width: 2200, height: 1045,
  },
} satisfies Record<string, Crop>;
