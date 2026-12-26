import { expect, test, type Browser, type Page } from "@playwright/test";

/**
 * The home page: the packing bench at the top, and the scenes under it that follow the scroll.
 * Window sizes, and the height of the screen where that is more: a phone's browser keeps some of it for itself, and the scene asks for the screen.
 */
const SIZES = [[1920, 1080], [1440, 900], [1366, 768], [1280, 720], [1280, 640], [1180, 820], [1024, 768], [768, 1024], [430, 932], [390, 844], [390, 664, 844], [375, 635, 812], [360, 640, 800]] as const;
/** Too small for the scene. The same picture, email, order and four steps are under each other there. */
const SMALL = [[375, 667], [320, 568], [667, 375], [844, 390]] as const;
/** A place inside each step, as a part of the way, and what it says. */
const STEPS = [[0.2, "A customer emails an order."], [0.42, "BetterDesk looks up the item."], [0.65, "It asks when something needs checking."], [1, "Someone on your team approves it."]] as const;
const sized = (browser: Browser, [width, height, screen]: readonly number[]) => browser.newPage({ viewport: { width, height }, screen: { width, height: screen ?? height } });

const go = async (page: Page, part: number) => {
  await page.evaluate((p) => {
    const run = document.querySelector(".bench-run")!, r = run.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * p, behavior: "instant" });
  }, part);
};
const ready = async (page: Page) => {
  await page.goto("/");
  await expect(page.locator(".bench")).toHaveAttribute("data-on", "");
  await go(page, 0.02);
  await expect(page.locator(".bench-art canvas")).toHaveCSS("visibility", "visible");
};
/** A short sum of what is on the canvas, to tell two pictures apart. */
const drawn = (page: Page) => page.locator(".bench-art canvas").evaluate((c: HTMLCanvasElement) => {
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  let h = 0;
  for (let i = 0; i < d.length; i += 404) h = (h * 31 + d[i]) % 1000000007;
  return h;
});
const seen = (page: Page) => page.locator(".bench-says > li").evaluateAll((l) => l.map((e) => Number(getComputedStyle(e).opacity)));
/** The picture has caught up with the page: two looks in a row are the same. */
const still = async (page: Page) => {
  let was = -1;
  await expect.poll(async () => { const now = await drawn(page), same = now === was; was = now; return same; }, { intervals: [150] }).toBe(true);
};
const only = (i: number) => STEPS.map((_, k) => (k === i ? 1 : 0));

test.describe("the bench", () => {
  test("follows the scroll both ways, one step at a time, and the same place always shows the same picture", async ({ page }) => {
    await ready(page);
    const first: number[] = [];
    for (const i of [0, 1, 2, 3, 2, 1, 0]) {
      await go(page, STEPS[i][0]);
      await expect.poll(() => seen(page)).toEqual(only(i));
      await expect(page.locator(".bench-say").nth(i)).toHaveText(STEPS[i][1]);
      await expect(page.locator(".bench-say").nth(i)).toBeInViewport({ ratio: 1 });
      await still(page);
      const now = await drawn(page);
      if (first[i] === undefined) first[i] = now; else expect(now, STEPS[i][1]).toBe(first[i]);
    }
    expect(new Set(first).size).toBe(STEPS.length);
  });

  test("the codes, counts and sums are the ones the demo under it works with, and the boxes wait for a person", async ({ page }) => {
    await ready(page);
    const tags = page.locator(".bench-tag"), waits = tags.nth(1).getByText("Needs your OK"), yes = tags.nth(1).getByText("Approved");
    await go(page, 0.65);
    await expect(tags.nth(0)).toHaveText(/TP-CLR36\s*2 cases\s*\$108\.00\s*Matched/);
    await expect(tags.nth(1)).toHaveText(/BX-121212\s*12 bundles of 25\s*\$270\.00\s*Needs your OK/);
    for (const n of [0, 1]) await expect(tags.nth(n)).toHaveCSS("opacity", "1");
    await expect(waits).toHaveCSS("opacity", "1");
    await expect(yes).toHaveCSS("opacity", "0");
    await expect(page.locator(".bench-text")).toHaveText(/Please send\s*300 of the 12x12x12 boxes\s*and 2 cases clear tape\./);
    const demo = page.locator("#demo");
    for (const word of ["TP-CLR36", "BX-121212", "$108.00", "$270.00"]) await expect(demo).toContainText(word);
    // The last step is a person's, and only then does the label say so.
    await go(page, 1);
    await expect(yes).toHaveCSS("opacity", "1");
    await expect(waits).toHaveCSS("opacity", "0");
    await go(page, 0.72);
    await expect(waits).toHaveCSS("opacity", "1");
    // Nothing is pointed at before its own step.
    await go(page, 0.2);
    for (const n of [0, 1]) await expect(tags.nth(n)).toHaveCSS("opacity", "0");
  });

  test("a wheel moves it in small steps, and it stops when the page stops", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await ready(page);
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, 500);
    await still(page);
    const frames = await page.evaluate(() => new Promise<number>((done) => {
      let n = 0;
      const p = CanvasRenderingContext2D.prototype, was = p.drawImage as (...a: unknown[]) => void;
      p.drawImage = function (this: CanvasRenderingContext2D, ...a: unknown[]) { n++; return was.apply(this, a); } as typeof p.drawImage;
      setTimeout(() => { p.drawImage = was as typeof p.drawImage; done(n); }, 600);
    }));
    expect(frames).toBe(0);
  });

  test("the opening words never lie on the goods, and both ways on are in the first window, at any size", async ({ browser }) => {
    test.setTimeout(60_000);
    for (const size of [...SIZES, ...SMALL]) {
      const [width, height] = size, page = await sized(browser, size);
      await page.goto("/");
      // The goods, measured on the two first pictures as parts of them: left, top, right, bottom.
      const hit = await page.evaluate(() => {
        const upright = matchMedia("(max-aspect-ratio: 4/5)").matches, p = document.querySelector(".bench-art")!.getBoundingClientRect(), out: string[] = [];
        const goods = upright ? [[0.34, 0.605, 0.635, 0.89], [0.61, 0.775, 0.905, 0.89], [0.165, 0.73, 0.345, 0.92], [0.205, 0.805, 0.36, 0.93]] : [[0.46, 0.655, 0.54, 0.865], [0.473, 0.49, 0.54, 0.7], [0.54, 0.55, 0.645, 0.87], [0.64, 0.365, 0.815, 0.845], [0.81, 0.65, 0.97, 0.92]];
        for (const el of document.querySelectorAll(".bench-words *")) for (const n of el.childNodes) if (n.nodeType === 3) {
          const g = document.createRange();
          g.selectNodeContents(n);
          for (const t of g.getClientRects()) for (const [l, top, r, b] of goods) if (t.left < p.left + p.width * r && t.right > p.left + p.width * l && t.top < p.top + p.height * b && t.bottom > p.top + p.height * top) out.push(n.textContent!);
        }
        return [...new Set(out)];
      });
      expect(hit, `opening at ${width}x${height}`).toEqual([]);
      for (const way of await page.locator(".bench-words a").all()) {
        const b = (await way.boundingBox())!;
        expect(b.y + b.height, `${await way.innerText()} at ${width}x${height}`).toBeLessThanOrEqual(height);
      }
      await page.close();
    }
  });

  test("the words, the email and the labels never cover each other, and all of them are inside the window, at any size", async ({ browser }) => {
    test.setTimeout(150_000);
    for (const size of SIZES) {
      const [width, height] = size, page = await sized(browser, size);
      await ready(page);
      for (const [i, [part, say]] of STEPS.entries()) {
        await go(page, part);
        await expect.poll(() => seen(page)).toEqual(only(i));
        await still(page);
        const wrong = await page.evaluate((n) => {
          const bar = document.querySelector(".site-header")!.getBoundingClientRect().bottom, out: string[] = [], g = document.createRange();
          g.selectNodeContents(document.querySelectorAll(".bench-says > li")[n]);
          // The sheet the email is on, which can be shorter than its box.
          const mail = document.querySelector(".bench-mail")!, box = mail.getBoundingClientRect(), sheet = new DOMRect(box.x, box.y, box.width, parseFloat(getComputedStyle(mail, "::before").height));
          const parts: [string, DOMRect[]][] = [["the words", [...g.getClientRects()].filter((r) => r.width > 1)], ["the email", [sheet]]];
          document.querySelectorAll(".bench-tag").forEach((t, k) => { if (getComputedStyle(t).opacity === "1") parts.push([`label ${k}`, [t.getBoundingClientRect()]]); });
          for (const [name, rects] of parts) for (const r of rects) if (r.left < 0 || r.right > innerWidth || r.top < bar - 1 || r.bottom > innerHeight) out.push(`${name} outside: ${[r.left, r.top, r.right, r.bottom].map(Math.round)}`);
          for (const [a, one] of parts) for (const [b, two] of parts) if (a < b && one.some((x) => two.some((y) => x.left < y.right - 1 && x.right > y.left + 1 && x.top < y.bottom - 1 && x.bottom > y.top + 1))) out.push(`${a} on ${b}`);
          return [...new Set(out)];
        }, i);
        expect(wrong, `${say} at ${width}x${height}`).toEqual([]);
      }
      await page.close();
    }
  });

  test("without its film the scene plays over the still picture, and nothing further down has moved", async ({ page }) => {
    const place = () => page.evaluate(() => Math.round(document.querySelector("#demo")!.getBoundingClientRect().top + scrollY));
    await ready(page);
    const with_ = await place();
    for (const how of ["lost", "late", "broken"]) {
      let open = () => {};
      const held = new Promise<void>((done) => { open = done; });
      await page.unrouteAll({ behavior: "ignoreErrors" });
      await page.route("**/film/*", async (r) => { if (how === "lost") return r.abort(); if (how === "broken") return r.fulfill({ status: 200, body: "not a film" }); await held; await r.continue().catch(() => undefined); });
      await page.goto("/");
      for (const [i, [part, say]] of STEPS.entries()) {
        await go(page, part);
        await expect.poll(() => seen(page), `${how}: ${say}`).toEqual(only(i));
      }
      await expect(page.locator(".bench"), how).toHaveAttribute("data-on", "");
      // An empty canvas would be a black window. It stays out of sight until there is a frame on it.
      await expect(page.locator(".bench-art canvas"), how).toHaveCSS("visibility", "hidden");
      await expect(page.locator(".bench-art img"), how).toBeVisible();
      for (const tag of await page.locator(".bench-tag").all()) await expect(tag, how).toHaveCSS("opacity", "1");
      expect(await place(), how).toBe(with_);
      open();
      if (how === "late") await expect(page.locator(".bench-art canvas")).toHaveCSS("visibility", "visible");
    }
  });

  test("less data plays the scene and fetches no film", async ({ page }) => {
    const asked: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/film/")) asked.push(r.url()); });
    await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
    await page.goto("/");
    for (const [i, [part]] of STEPS.entries()) { await go(page, part); await expect.poll(() => seen(page)).toEqual(only(i)); }
    await page.waitForTimeout(1500);
    expect(asked).toEqual([]);
  });

  test("less movement and a small window get the picture, the email, the order and all four steps, and no film", async ({ browser }) => {
    for (const [how, size] of [["calm", [1280, 800]], ...SMALL.map((s) => ["small", s] as const)] as [string, readonly number[]][]) {
      const page = await sized(browser, size), where = `${how} ${size}`;
      if (how === "calm") await page.emulateMedia({ reducedMotion: "reduce" });
      const asked: string[] = [];
      page.on("request", (r) => { if (r.url().includes("/film/")) asked.push(r.url()); });
      await page.goto("/");
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(1500);
      expect(asked, where).toEqual([]);
      for (const [i, [, say]] of STEPS.entries()) {
        const step = page.locator(".bench-says > li").nth(i);
        await step.scrollIntoViewIfNeeded();
        await expect(step.locator(".bench-say"), where).toHaveText(say);
        await expect(step, where).toHaveCSS("opacity", "1");
      }
      await expect(page.locator(".bench-mail"), where).toBeVisible();
      for (const tag of await page.locator(".bench-tag").all()) await expect(tag, where).toBeVisible();
      // Nobody has approved anything on a page that stands still.
      await expect(page.locator(".bench-tag").nth(1).getByText("Needs your OK"), where).toHaveCSS("opacity", "1");
      await page.close();
    }
  });

  test("the still version never runs off the side, at any width", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const width of [320, 390, 640, 767, 768, 960, 1024, 1180, 1280, 1408, 1920]) for (const height of [500, 900]) {
      await page.setViewportSize({ width, height });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}x${height}`).toBeLessThanOrEqual(0);
      for (const tag of await page.locator(".bench-tag").all()) expect(await tag.evaluate((e) => e.scrollWidth <= e.clientWidth), `${width}x${height}`).toBe(true);
    }
  });

  test("a tablet turned on its side gets the other film, at the same place in the story", async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    const asked: string[] = [];
    page.on("request", (r) => { const m = /\/film\/(\w+)\./.exec(r.url()); if (m) asked.push(m[1]); });
    await ready(page);
    await go(page, 0.65);
    await expect.poll(() => seen(page)).toEqual(only(2));
    await page.setViewportSize({ width: 1180, height: 820 });
    await go(page, 0.65);
    await expect.poll(() => asked).toEqual(["phone", "wide"]);
    await expect(page.locator(".bench-art canvas")).toHaveCSS("visibility", "visible");
    await expect.poll(() => seen(page)).toEqual(only(2));
    const [w, h] = await page.locator(".bench-art canvas").evaluate((c: HTMLCanvasElement) => [c.width, c.height]);
    expect(w).toBeGreaterThan(h);
  });

  test("the file waits until the page can be read", async ({ page }) => {
    const order: string[] = [];
    page.on("request", (r) => { if (r.url().includes("/film/")) order.push("film"); });
    page.on("load", () => order.push("load"));
    await page.goto("/");
    await expect.poll(() => order.includes("film"), { timeout: 5000 }).toBe(true);
    expect(order[0]).toBe("load");
  });

  test("a keyboard that goes back to the first buttons finds the first picture", async ({ page }) => {
    await ready(page);
    await go(page, 0.6);
    await expect.poll(async () => (await seen(page))[2]).toBe(1);
    // From the first thing after the scene, one step back.
    await page.locator("#demo").getByRole("link").first().evaluate((e: HTMLElement) => e.focus({ preventScroll: true }));
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator(".bench-words a").last()).toBeFocused();
    await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
    await expect(page.locator(".bench-words")).toHaveCSS("opacity", "1");
  });
});

test("four sheets lie on each other, and every word of the one in front is clear of the bar and the window's edge", async ({ page }) => {
  for (const [width, height] of [[1920, 1080], [1440, 900], [1280, 680], [1024, 768]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    for (const n of [0, 1, 2, 3]) {
      const sheet = page.locator(".sheet").nth(n);
      // As far as the sheet has come to rest and the next one hasn't started over it.
      await sheet.evaluate((e, i) => {
        const li = e.parentElement!, stack = li.parentElement!, step = li.offsetHeight + parseFloat(getComputedStyle(stack).rowGap);
        scrollTo({ top: scrollY + stack.getBoundingClientRect().top + i * step - (parseFloat(getComputedStyle(li).top) || 80), behavior: "instant" });
      }, n);
      await page.waitForTimeout(120);
      const r = await sheet.evaluate((e) => {
        const bar = document.querySelector(".site-header")!.getBoundingClientRect().bottom, g = document.createRange();
        g.selectNodeContents(e);
        const at = [...g.getClientRects()].filter((x) => x.width > 1);
        return { above: Math.min(...at.map((x) => x.top)) - bar, below: innerHeight - Math.max(...at.map((x) => x.bottom)) };
      });
      expect(r.above, `sheet ${n} at ${width}x${height}`).toBeGreaterThanOrEqual(0);
      expect(r.below, `sheet ${n} at ${width}x${height}`).toBeGreaterThanOrEqual(0);
    }
  }
});

test("on a phone, for the keyboard and with less movement the four sheets are simply under each other", async ({ page }) => {
  const under = () => page.locator(".stack > li").evaluateAll((l) => { const at = l.map((e) => e.getBoundingClientRect()); return l.every((e) => getComputedStyle(e).position !== "sticky") && at.every((r, i) => !i || r.top >= at[i - 1].bottom); });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  expect(await under()).toBe(true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await ready(page);
  expect(await under()).toBe(false);
  await page.keyboard.press("Tab");
  expect(await under()).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await under()).toBe(true);
});

test("the sentence is read into the light word by word, and the words that wait can still be read", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const words = page.locator(".lit i"), dim = page.locator(".lit i[data-dim]");
  const at = (part: number) => page.locator(".lit").evaluate((e, p) => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top - innerHeight * p, behavior: "instant" }); }, part);
  await at(0.95);
  const all = await words.count();
  await expect.poll(() => dim.count()).toBeGreaterThan(all / 2);
  await at(0.1);
  await expect.poll(() => dim.count()).toBe(0);
  await at(0.95);
  await expect.poll(() => dim.count()).toBeGreaterThan(all / 2);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(dim).toHaveCount(0);
});

test("the line over each setup step is drawn as the step comes up, and is whole when less movement is asked for", async ({ page }) => {
  await page.goto("/how-it-works");
  const step = page.locator(".walk > li");
  /** How much of its line is there, from nothing to all of it. */
  const line = (n: number) => step.nth(n).evaluate((e) => { const s = getComputedStyle(e, "::after"); return s.scale === "none" ? 1 : parseFloat(s.scale); });
  const at = (n: number, part: number) => step.nth(n).evaluate((e, p) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - innerHeight * p, behavior: "instant" }), part);
  await expect(step).toHaveCount(9);
  for (const n of [4, 8, 6]) {
    await at(n, 0.98);
    await expect.poll(() => line(n)).toBeLessThan(0.3);
    // The words never wait for it.
    await expect(step.nth(n)).toHaveCSS("opacity", "1");
    await at(n, 0.2);
    await expect.poll(() => line(n)).toBe(1);
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/how-it-works");
  for (const n of [0, 4, 8]) expect(await line(n)).toBe(1);
});

test("two sliders answer with hours and money, say no when they should, and work by keyboard", async ({ page }) => {
  for (const where of ["/", "/pricing"]) {
    await page.goto(where);
    const orders = page.locator(".back").getByRole("slider", { name: /emailed orders? a day/ }), minutes = page.locator(".back").getByRole("slider", { name: /each one takes/ }), hours = page.getByTestId("back-hours"), says = page.getByTestId("back-says");
    await expect(orders).toHaveValue("15");
    await expect(minutes).toHaveValue("10");
    await expect(hours).toHaveText(/31\.5\s*hours a month/);
    await expect(says).toHaveText("At $27 an hour, that’s about $851 of your team’s time. Take off the $400 fee and about $451 is left.");
    await expect(page.locator(".back-note")).toContainText("we haven’t measured it with a customer yet");
    await orders.fill("30");
    await expect(hours).toContainText("63");
    await expect(says).toHaveText("At $27 an hour, that’s about $1,701 of your team’s time. Take off the $400 fee and about $1,301 is left.");
    await minutes.fill("2");
    await expect(says).toHaveText("On these numbers, BetterDesk isn’t worth the fee.");
    await minutes.fill("30");
    await orders.fill("5");
    await expect(says).toHaveText("You have few orders, but each one takes a long time. Time a few before you count on this.");
    await minutes.fill("10");
    await orders.focus();
    await page.keyboard.press("ArrowRight");
    await expect(orders).toHaveValue("6");
    await expect(orders).toHaveAttribute("aria-valuetext", "6 orders a day. 12.6 hours saved a month. On these numbers, BetterDesk isn’t worth the fee.");
    // As far as it goes, the published price still covers it.
    await page.keyboard.press("End");
    await expect(orders).toHaveValue("47");
    expect(await page.evaluate(() => (window as unknown as { __bdEvents?: string[] }).__bdEvents ?? [])).toEqual([]);
  }
});

test("a day at the desk: one picture for each hour, the right one beside its words, and all four without movement", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const words = page.locator(".hour-words"), art = page.locator(".hour-art");
  await expect(words).toHaveCount(4);
  for (const n of [0, 2, 3, 1]) {
    await words.nth(n).evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: "instant" }); });
    await expect.poll(() => art.evaluateAll((l) => l.map((e) => Number(getComputedStyle(e).opacity)))).toEqual([0, 1, 2, 3].map((k) => (k <= n ? 1 : 0)));
    await expect(art.nth(n)).toBeInViewport({ ratio: 0.95 });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // Without movement one picture takes the place of the other at once: at no point is one half there.
  for (const n of [0, 1, 2, 3]) {
    await words.nth(n).evaluate((e) => { const r = e.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + r.height / 2 - innerHeight / 2, behavior: "instant" }); });
    await expect.poll(() => art.evaluateAll((l) => l.map((e) => Number(getComputedStyle(e).opacity)))).toEqual([0, 1, 2, 3].map((k) => (k <= n ? 1 : 0)));
  }
});

test("the email keeps its margin on every screen", async ({ page }) => {
  for (const [width, height] of [[390, 844], [1440, 900], [2560, 1300]] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const share = await page.locator(".bench-mail").evaluate((mail) => {
      const paper = mail.getBoundingClientRect(), right = Math.max(...[...mail.querySelectorAll("mark")].map((m) => m.getBoundingClientRect().right));
      return (paper.right - right) / paper.width;
    });
    expect(share, `at ${width}`).toBeGreaterThan(0.03);
  }
});
