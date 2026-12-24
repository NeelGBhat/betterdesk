#!/usr/bin/env node
// Refuses a public launch while anything the founder must supply or approve is missing.
// Run after `npm run build`, with the same environment values the live site will use.
// It reads only whether each value is present. It never prints a value.
import fs from "node:fs";
import path from "node:path";

const env = process.env;
const problems = [];
const need = (name, what) => { if (!env[name]?.trim()) problems.push(`Missing ${what} (${name})`); };

need("NEXT_PUBLIC_SITE_URL", "approved production domain");
need("NEXT_PUBLIC_FOUNDER_NAME", "founder name");
need("NEXT_PUBLIC_FOUNDER_BIO", "short founder bio");
need("NEXT_PUBLIC_CONTACT_EMAIL", "business email");
need("NEXT_PUBLIC_CONTACT_PHONE", "business phone number");
need("NEXT_PUBLIC_LEGAL_NAME", "legal business name or signing adult");
need("NEXT_PUBLIC_BOOKING_URL", "booking link");
need("NEXT_PUBLIC_MAILING_ADDRESS", "mailing address");
if (env.NEXT_PUBLIC_LEGAL_REVIEWED !== "yes") problems.push("Privacy and terms pages are not marked as legally reviewed (NEXT_PUBLIC_LEGAL_REVIEWED must be yes, set only after a qualified review)");
for (const [n, w] of [
  ["SUPABASE_URL", "inquiry storage address"], ["SUPABASE_SERVICE_ROLE_KEY", "inquiry storage key"], ["RESEND_API_KEY", "email provider key"],
  ["INQUIRY_NOTIFY_TO", "address that receives inquiries"], ["INQUIRY_NOTIFY_FROM", "verified sender address"], ["INQUIRY_HASH_SECRET", "secret for scrambling sender addresses"],
]) need(n, w);
if (env.INQUIRY_TEST_MODE) problems.push("INQUIRY_TEST_MODE is set. It must never be set on the live site");
for (const n of Object.keys(env)) {
  if (n.startsWith("NEXT_PUBLIC_") && /KEY|SECRET|TOKEN|PASSWORD/.test(n)) problems.push(`${n} looks like a secret but would be shipped to browsers`);
}

// Look at what was actually built.
const out = path.resolve(".next/server/app");
if (!fs.existsSync(out)) problems.push("No build found. Run `npm run build` first");
else {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  for (const f of walk(out).filter((f) => f.endsWith(".html"))) {
    const html = fs.readFileSync(f, "utf8");
    const page = "/" + path.relative(out, f).replace(/(index)?\.html$/, "");
    if (html.includes("[FILL IN")) problems.push(`${page} still shows a [FILL IN] placeholder`);
    if (html.includes("data-legal-draft")) problems.push(`${page} still carries the legal-review label`);
    if (/lorem ipsum|TODO|TBD/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ""))) problems.push(`${page} contains placeholder text`);
  }
}

if (problems.length) {
  console.error(`NOT READY TO LAUNCH. ${problems.length} thing(s) to resolve:\n` + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log("Release check passed. Launch still needs the founder's explicit approval.");
