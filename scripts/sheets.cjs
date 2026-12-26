// The four papers on the clipboard in "What changes on a normal day.", ink on clear, for scripts/reel.py to print: node scripts/sheets.cjs http://localhost:3000
// The numbers are the ones in lib/demo/fixtures.ts and lib/workflows/fixtures.ts. tests/unit/sheets.test.ts compares them.
// CHROMIUM names an installed browser when Playwright has none of its own.
const { chromium } = require("playwright");
const row = (a, b, due = "") => `<p class="row ${due}"><span>${a}</span><b>${b}</b></p>`;
const SHEETS = {
  day_early: `<p class="top">Order <b>PO 1042</b></p><p class="big">300 of the 12x12x12 boxes, and 2 cases clear tape.</p>`,
  day_late: `<p class="top">Price request</p><p class="big">Can you price 300 boxes for Friday?</p>`,
  day_after: `<p class="top">Supplier’s bill <b>B-882</b></p>${row("Billed", "12 bundles")}${row("Received", "10 bundles", "due")}`,
  day_evening: `<p class="top">Invoice <b>INV-1042</b></p>${row("Billed", "$378.00")}${row("Paid", "$300.00")}${row("Still open", "$78.00", "due")}`,
};
if (require.main === module) (async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined }), p = await b.newPage({ viewport: { width: 700, height: 700 }, deviceScaleFactor: 3, javaScriptEnabled: false }); // Only its fonts are wanted. Its scripts would put the page back.
  await p.goto(process.argv[2]);
  await p.evaluate(() => document.fonts.ready);
  for (const [name, html] of Object.entries(SHEETS)) {
    await p.evaluate((h) => {
      document.documentElement.style.cssText = "background: none";
      document.body.style.cssText = "background: none; display: block; min-height: 0";
      document.body.innerHTML = `<style>
        .s { width: 432px; height: 412px; padding: 40px 32px 28px; color: #291a12; font-family: var(--sans); font-size: 25px; line-height: 1.3 }
        .top { padding-bottom: 18px; border-bottom: 2px solid #c9b48c; color: #603e1e } .top b { color: #291a12 }
        .big { margin-top: 26px; font-family: var(--serif); font-weight: 560; font-size: 49px; line-height: 1.12; letter-spacing: -0.02em; text-wrap: balance }
        .row { display: flex; justify-content: space-between; align-items: baseline; padding: 17px 0; border-bottom: 2px solid #e2d3b3 } .row b { font-family: var(--serif); font-weight: 560; font-size: 41px; letter-spacing: -0.02em; font-variant-numeric: lining-nums }
        .due, .due b { color: #8c301f }
      </style><div class="s">${h}</div>`;
    }, html);
    await p.evaluate(() => document.fonts.ready);
    await p.locator(".s").screenshot({ path: `${__dirname}/${name}.png`, omitBackground: true });
  }
  await b.close();
})();
module.exports = { SHEETS };
