/** One listener and one frame for everything on the page that follows the scroll position. All readers measure first; then all of them draw. */
type Follower = { read: () => void; draw?: () => void };
const followers = new Set<Follower>();
let frame = 0;

function tick() {
  frame = 0;
  followers.forEach((f) => f.read());
  followers.forEach((f) => f.draw?.());
}
/** Something other than the scroll position changed: measure and draw again in the next frame. */
export const ask = () => { frame ||= requestAnimationFrame(tick); };

/** Starts following. Returns the way to stop. */
export function follow(f: Follower) {
  if (!followers.size) {
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    window.addEventListener("pageshow", ask);
  }
  followers.add(f);
  ask();
  return () => {
    followers.delete(f);
    if (followers.size) return;
    cancelAnimationFrame(frame);
    frame = 0;
    window.removeEventListener("scroll", ask);
    window.removeEventListener("resize", ask);
    window.removeEventListener("pageshow", ask);
  };
}

/** How far a stretch has been read, 0 to 1. A stretch with no length has not started. */
export const progress = (from: number, length: number) => (length > 0 ? Math.min(1, Math.max(0, from / length)) : 0);
