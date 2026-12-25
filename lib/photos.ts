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
  "maple": {
    avif: "/photos/maple-640.3907ff90.avif 640w, /photos/maple-852.8c80071d.avif 852w",
    webp: "/photos/maple-640.701ba10c.webp 640w, /photos/maple-852.ebb1c1b2.webp 852w",
    src: "/photos/maple.7d0ca5a0.jpg", width: 852, height: 683,
  },
  "maple-close": {
    avif: "/photos/maple-close-512.3340c6ba.avif 512w",
    webp: "/photos/maple-close-512.a27d8416.webp 512w",
    src: "/photos/maple-close.4f369202.jpg", width: 512, height: 342,
  },
  "maple-leaf": {
    avif: "/photos/maple-leaf-172.8b66a7cd.avif 172w",
    webp: "/photos/maple-leaf-172.b07ad7e5.webp 172w",
    src: "/photos/maple-leaf-172.b07ad7e5.webp", width: 172, height: 145,
  },
  "maple-phone": {
    avif: "/photos/maple-phone-420.3c33e3ce.avif 420w, /photos/maple-phone-819.ef42dd78.avif 819w",
    webp: "/photos/maple-phone-420.7987e2cd.webp 420w, /photos/maple-phone-819.b45ac297.webp 819w",
    src: "/photos/maple-phone.b17104ca.jpg", width: 819, height: 410,
  },
  "pots": {
    avif: "/photos/pots-440.3376e714.avif 440w",
    webp: "/photos/pots-440.5f23f075.webp 440w",
    src: "/photos/pots.ddcb50f0.jpg", width: 440, height: 322,
  },
  "pots-phone": {
    avif: "/photos/pots-phone-368.936ef38c.avif 368w",
    webp: "/photos/pots-phone-368.25e15211.webp 368w",
    src: "/photos/pots-phone.e1f48763.jpg", width: 368, height: 298,
  },
  "rows": {
    avif: "/photos/rows-900.0e9c79d4.avif 900w, /photos/rows-1024.c09f72bd.avif 1024w",
    webp: "/photos/rows-900.84c4a75c.webp 900w, /photos/rows-1024.162dad84.webp 1024w",
    src: "/photos/rows.0279eefe.jpg", width: 1024, height: 509,
  },
  "rows-phone": {
    avif: "/photos/rows-phone-420.abadad31.avif 420w, /photos/rows-phone-656.c70b9deb.avif 656w",
    webp: "/photos/rows-phone-420.27b58185.webp 420w, /photos/rows-phone-656.080da2ef.webp 656w",
    src: "/photos/rows-phone.be3aab3f.jpg", width: 656, height: 529,
  },
  "trays": {
    avif: "/photos/trays-480.9369617f.avif 480w, /photos/trays-800.945f7534.avif 800w, /photos/trays-1024.dd8aa114.avif 1024w",
    webp: "/photos/trays-480.4e194ab5.webp 480w, /photos/trays-800.d6b7eca4.webp 800w, /photos/trays-1024.3392bcc1.webp 1024w",
    src: "/photos/trays.cd9e2f2e.jpg", width: 1024, height: 901,
  },
} satisfies Record<string, Crop>;
