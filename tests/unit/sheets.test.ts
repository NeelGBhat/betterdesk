import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { SAMPLES } from "@/lib/demo/fixtures";
import { usd } from "@/lib/pricing";
import { BILL, INVOICE, LEDGERS, QUOTE, SLIPS } from "@/lib/workflows/fixtures";
import { applied, verdict } from "@/lib/workflows/payment";

const { SHEETS } = createRequire(import.meta.url)("../../scripts/sheets.cjs") as { SHEETS: Record<string, string> };

describe("the papers printed into the pictures of the day", () => {
  const { packaging } = SAMPLES;
  it("carry the numbers of the examples", () => {
    expect(SHEETS.day_early).toContain(`PO ${packaging.po}`);
    expect(SHEETS.day_early).toContain(packaging.bundle.phrase);
    expect(SHEETS.day_early).toContain(packaging.lines[0].phrase);
    expect(QUOTE.email).toContain(SHEETS.day_late.match(/class="big">(.*?)</)![1]);
    expect(SHEETS.day_after).toContain(`${BILL.qty} bundles`);
    expect(SHEETS.day_after).toContain(`${SLIPS[0].qty} bundles`);
    for (const cents of [INVOICE.cents, applied(INVOICE, LEDGERS.part), verdict(INVOICE, LEDGERS.part, true).openCents!]) expect(SHEETS.day_evening).toContain(usd(cents));
    expect(JSON.stringify([BILL.no, INVOICE.no])).toMatch(/B-882.*INV-1042/);
  });
});
