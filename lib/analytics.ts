// The only five events this site records. Names only: no fields, values, URLs or IDs ever go with them.
export type EventName = "demo_started" | "demo_completed" | "calculator_used" | "book_call_clicked" | "inquiry_sent";

type Sink = (name: EventName) => void;

declare global {
  interface Window {
    __bdSink?: Sink;
  }
}

/**
 * Records one event. External collection is off unless a provider sink has been attached,
 * which this build never does. Tests attach their own sink to watch the events. A failing sink can never break the page.
 */
export function track(name: EventName): void {
  if (typeof window === "undefined") return;
  try {
    window.__bdSink?.(name);
  } catch {
    /* analytics must never block the experience */
  }
}
