import { z } from "zod";
import { servicesParam } from "@/lib/selection";
import { SERVICE_ORDER } from "@/lib/services";

/** Our security rules forbid building code from text. Without this the library tries it once, and the browser reports it. */
z.config({ jitless: true });

export const ORDER_VOLUMES = ["under 10", "10 to 14", "15 to 39", "40 or more"] as const;
export const SYSTEMS = ["QuickBooks Online", "QuickBooks Desktop", "NetSuite", "Spreadsheet", "Other", "Not sure"] as const;

export const SUCCESS_MESSAGE = "Thanks. We’ll reply within one business day.";
export const FAILURE_MESSAGE = "That didn’t send, but your answers are still here. Try again, or email us.";
export const LATER_MESSAGE = "That didn’t send, because there were too many tries in a short time. Your answers are still here. Wait a few minutes and try again, or email us.";
export const HELPER_TEXT = "Please don’t include customer orders or private information.";

const noControl = (s: string) => !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(s);
const line = (max: number, required: string) =>
  z.string().trim().min(1, required).max(max, `Keep this under ${max} characters.`).refine((s) => noControl(s) && !/[\r\n]/.test(s), "Remove line breaks or unusual characters.");

export const inquirySchema = z.strictObject({
  /** The jobs it is about, each once and in our own order. Empty when somebody has not picked one. */
  services: z.array(z.enum(SERVICE_ORDER)).max(SERVICE_ORDER.length).refine((s) => servicesParam(s) === s.join(","), "Choose from the four jobs."),
  name: line(100, "Enter your name."),
  company: line(120, "Enter your company."),
  email: z.string().trim().min(1, "Enter your work email.").max(254, "That email is too long.").refine((s) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(s), "Enter an email like name@company.com."),
  phone: z.string().trim().max(40, "Keep this under 40 characters.").refine((s) => s === "" || /^[0-9+().\-\s]{7,40}(?:\s?(?:x|ext\.?)\s?\d{1,6})?$/i.test(s), "Enter a phone number, or leave this blank."),
  sells: line(200, "Tell us what you sell."),
  /** Asked for, and kept, only with Orders. Nobody has to make up an order count to ask about bills. */
  volume: z.union([z.enum(ORDER_VOLUMES), z.literal("")], "Choose how many emailed orders you get a day."),
  system: z.enum(SYSTEMS, "Choose your current system."),
  notes: z.string().trim().max(2000, "Keep this under 2,000 characters.").refine(noControl, "Remove unusual characters."),
}).refine((a) => !Array.isArray(a?.services) || a.services.includes("orders") === !!a.volume, {
  path: ["volume"], message: "Choose how many emailed orders you get a day.",
  when: () => true, // Said together with whatever else needs mending, and not only once the rest is right.
});

export type Inquiry = z.infer<typeof inquirySchema>;
/** The questions with a box of their own. The jobs are picked above them. */
export type InquiryField = Exclude<keyof Inquiry, "services">;

export const FIELD_ORDER: InquiryField[] = ["name", "company", "email", "phone", "sells", "system", "volume", "notes"];

export const EMPTY_INQUIRY: Record<InquiryField, string> = {
  name: "", company: "", email: "", phone: "", sells: "", volume: "", system: "", notes: "",
};

export function fieldErrors(issues: readonly { path: readonly PropertyKey[]; message: string }[], skip = 0): Partial<Record<InquiryField, string>> {
  const out: Partial<Record<InquiryField, string>> = {};
  for (const issue of issues) {
    const key = issue.path[skip] as InquiryField | undefined;
    if (key && FIELD_ORDER.includes(key) && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** The request body: the answers, an opaque key for this attempt, and the trap field bots fill in. */
export const requestSchema = z.strictObject({
  attempt: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i),
  website: z.string().max(200),
  answers: inquirySchema,
});
