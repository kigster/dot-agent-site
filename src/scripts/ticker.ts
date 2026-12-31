import { prefersReducedMotion } from "./motionKit";

/** In pixels a second: slow enough to read a name as it passes. */
const SPEED = 55;
/** How long the line waits after a finger has left it. */
const AFTER_TOUCH = 2500;
/** Where the names fade out, in pixels: a link with the focus stays clear of it. */
const EDGE = 32;

/**
 * Lets a line that scrolls by hand also scroll by itself. It is the real
 * scroll position that moves, so a swipe, the keyboard and a click work as on
 * any other line. The line holds everything twice, and starts over, unseen,
 * after the first copy. Under reduced motion it is only the line to scroll.
 */
export function runTicker(section: HTMLElement): void {
  const line = section.querySelector<HTMLElement>("[data-ticker-line]")!;
  const [first, again] = line.querySelectorAll<HTMLElement>("ul");
  const button = section.querySelector<HTMLButtonElement>("[data-ticker-pause]")!;
  // A browser leaves a link that is half in view where it is.
  line.addEventListener("focusin", ({ target }) => {
    const link = (target as HTMLElement).getBoundingClientRect();
    const shown = line.getBoundingClientRect();
    if (link.left < shown.left + EDGE) line.scrollLeft -= shown.left + EDGE - link.left;
    else if (link.right > shown.right - EDGE) line.scrollLeft += link.right - shown.right + EDGE;
  });
  if (prefersReducedMotion()) return;

  let paused = false;
  let fingerDown = false;
  let leftAt = -AFTER_TOUCH;
  let at = line.scrollLeft;
  let last = performance.now();

  // From here on the second copy is needed, to close the loop.
  section.dataset.moves = "true";
  button.hidden = false;
  button.addEventListener("click", () => {
    paused = !paused;
    button.setAttribute("aria-pressed", String(paused));
  });
  line.addEventListener("touchstart", () => (fingerDown = true), { passive: true });
  for (const type of ["touchend", "touchcancel"])
    line.addEventListener(type, () => {
      fingerDown = false;
      leftAt = performance.now();
    });

  const waits = (now: number) =>
    paused || fingerDown || now - leftAt < AFTER_TOUCH || line.matches(":hover, :focus-within");

  const step = (now: number) => {
    const seconds = Math.min((now - last) / 1000, 0.1);
    last = now;
    // While it waits the line belongs to the hand, however slowly that moves it.
    if (waits(now)) at = line.scrollLeft;
    else {
      const round = again.offsetLeft - first.offsetLeft;
      at = (at + SPEED * seconds) % round;
      line.scrollLeft = at;
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
