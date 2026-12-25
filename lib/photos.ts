// Every photograph on the site, by crop and width. File names carry a content hash, so they can be cached for good.
// Credits are in lib/credits.ts and on /terms#photos.
export type Crop = { avif: string; webp: string; src: string; width: number; height: number };

export const PHOTOS = {
  "box": {
    avif: "/photos/box-640.3ce4e129.avif 640w, /photos/box-901.03474416.avif 901w",
    webp: "/photos/box-640.cdd19a25.webp 640w, /photos/box-901.b9c395a0.webp 901w",
    src: "/photos/box.741ce486.jpg", width: 901, height: 722,
  },
  "box-phone": {
    avif: "/photos/box-phone-420.f16c9ab4.avif 420w, /photos/box-phone-780.411d233d.avif 780w, /photos/box-phone-860.972008cf.avif 860w",
    webp: "/photos/box-phone-420.50a1a85c.webp 420w, /photos/box-phone-780.50d82b7f.webp 780w, /photos/box-phone-860.809c6047.webp 860w",
    src: "/photos/box-phone.e6809c93.jpg", width: 860, height: 430,
  },
  "gloves": {
    avif: "/photos/gloves-573.e9151d46.avif 573w",
    webp: "/photos/gloves-573.2ebdfccb.webp 573w",
    src: "/photos/gloves.ac70f5c1.jpg", width: 573, height: 458,
  },
  "gloves-phone": {
    avif: "/photos/gloves-phone-420.d31c0e99.avif 420w, /photos/gloves-phone-573.e130d808.avif 573w",
    webp: "/photos/gloves-phone-420.12deec94.webp 420w, /photos/gloves-phone-573.09e54a8c.webp 573w",
    src: "/photos/gloves-phone.9231e6df.jpg", width: 573, height: 281,
  },
  "house": {
    avif: "/photos/house-480.6b8e83a0.avif 480w, /photos/house-800.20f1c729.avif 800w, /photos/house-901.b134d49a.avif 901w",
    webp: "/photos/house-480.c6b63a57.webp 480w, /photos/house-800.e3fdb080.webp 800w, /photos/house-901.1ab1c0e8.webp 901w",
    src: "/photos/house.3cfbdebf.jpg", width: 901, height: 689,
  },
  "maple": {
    avif: "/photos/maple-640.3907ff90.avif 640w, /photos/maple-852.8c80071d.avif 852w",
    webp: "/photos/maple-640.701ba10c.webp 640w, /photos/maple-852.ebb1c1b2.webp 852w",
    src: "/photos/maple.7d0ca5a0.jpg", width: 852, height: 683,
  },
  "maple-leaf": {
    avif: "/photos/maple-leaf-172.aee1300c.avif 172w, /photos/maple-leaf-344.df1660e7.avif 344w",
    webp: "/photos/maple-leaf-172.9c59b569.webp 172w, /photos/maple-leaf-344.952ced28.webp 344w",
    src: "/photos/maple-leaf-172.9c59b569.webp", width: 172, height: 145,
  },
  "maple-phone": {
    avif: "/photos/maple-phone-420.3c33e3ce.avif 420w, /photos/maple-phone-819.ef42dd78.avif 819w",
    webp: "/photos/maple-phone-420.7987e2cd.webp 420w, /photos/maple-phone-819.b45ac297.webp 819w",
    src: "/photos/maple-phone.b17104ca.jpg", width: 819, height: 410,
  },
  "neel-bhat": {
    avif: "/photos/neel-bhat-186.e945af10.avif 186w, /photos/neel-bhat-368.80677f24.avif 368w",
    webp: "/photos/neel-bhat-186.22b9a8e2.webp 186w, /photos/neel-bhat-368.85c73943.webp 368w",
    src: "/photos/neel-bhat.d9b7ff1e.jpg", width: 368, height: 460,
  },
  "rows": {
    avif: "/photos/rows-900.a5c21af1.avif 900w, /photos/rows-1024.d7ed06b5.avif 1024w",
    webp: "/photos/rows-900.e8aef01d.webp 900w, /photos/rows-1024.a21de205.webp 1024w",
    src: "/photos/rows.9f8d55a9.jpg", width: 1024, height: 509,
  },
  "rows-phone": {
    avif: "/photos/rows-phone-420.d7bb08f8.avif 420w, /photos/rows-phone-656.9bddc6fb.avif 656w",
    webp: "/photos/rows-phone-420.e38d6b42.webp 420w, /photos/rows-phone-656.e23a61bb.webp 656w",
    src: "/photos/rows-phone.c6abee31.jpg", width: 656, height: 529,
  },
  "stock": {
    avif: "/photos/stock-480.de1e1394.avif 480w, /photos/stock-717.f50cec87.avif 717w",
    webp: "/photos/stock-480.017380cf.webp 480w, /photos/stock-717.fbb7da39.webp 717w",
    src: "/photos/stock.2d88f1a3.jpg", width: 717, height: 501,
  },
  "stock-phone": {
    avif: "/photos/stock-phone-420.7aa92659.avif 420w, /photos/stock-phone-584.eac4fd32.avif 584w",
    webp: "/photos/stock-phone-420.498480a6.webp 420w, /photos/stock-phone-584.b8f1d186.webp 584w",
    src: "/photos/stock-phone.1b6c539f.jpg", width: 584, height: 415,
  },
} satisfies Record<string, Crop>;
