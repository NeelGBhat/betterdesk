import { moves } from "./moves";

/**
 * Moves the reading place to something new, and the page only as far as it takes to see it. The browser's own way puts it in the middle
 * of the screen, which throws the page under a finger that has just pressed something. By keyboard it is there at once.
 */
export function bring(to: HTMLElement | null | undefined, view: Element | null | undefined = to) {
  if (!to) return;
  to.focus({ preventScroll: true });
  view?.scrollIntoView({ block: "nearest", behavior: moves() ? "smooth" : "instant" });
}
