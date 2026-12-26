// Photographs the email of the opening, ink on clear, for scripts/reel.py to print on the clipboard: node scripts/email.cjs http://localhost:3000
// CHROMIUM names an installed browser when Playwright has none of its own.
const { chromium } = require("playwright");
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined });
  for (const [name, viewport] of [["email", { width: 1440, height: 900 }], ["email_phone", { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport, deviceScaleFactor: 3, reducedMotion: "reduce" });
    await p.goto(process.argv[2]);
    await p.evaluate(() => document.fonts.ready);
    await p.addStyleTag({ content: `
      html, body { background: none !important; }
      body * { visibility: hidden !important; }
      .bench-mail, .bench-mail * { visibility: visible !important; background: none !important; box-shadow: none !important; }
      .bench-mail { width: 324px !important; }
      ${name === "email" ? "" : ".bench-text + .bench-head { display: none !important; }"}` });
    await p.locator(".bench-mail").screenshot({ path: `${__dirname}/${name}.png`, omitBackground: true, timeout: 8000 });
    await p.close();
  }
  await b.close();
})();
