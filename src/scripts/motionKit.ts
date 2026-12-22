import { animate, inView } from "motion";

/**
 * Shared helpers for the site's diagrams. Every diagram renders its final
 * state as static HTML; these helpers rewind it and play it forward.
 */

export const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const pause = (milliseconds: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, milliseconds));

/** Centre of `element`, relative to `container`'s top-left corner. */
function centreWithin(element: Element, container: Element): { x: number; y: number } {
  const box = element.getBoundingClientRect();
  const origin = container.getBoundingClientRect();
  return { x: box.left - origin.left + box.width / 2, y: box.top - origin.top + box.height / 2 };
}

/**
 * Moves a packet (an absolutely positioned dot inside `container`) from the
 * centre of `from` to the centre of `to`.
 */
export async function travel(
  packet: HTMLElement,
  from: Element,
  to: Element,
  container: Element,
  duration = 0.55,
): Promise<void> {
  const start = centreWithin(from, container);
  const end = centreWithin(to, container);
  await animate(
    packet,
    { x: [start.x, end.x], y: [start.y, end.y], opacity: [1, 1], scale: [0.6, 1] },
    { duration, ease: [0.65, 0, 0.35, 1] },
  );
  await animate(packet, { opacity: 0 }, { duration: 0.15 });
  // Back to the corner: where it stopped may lie outside a window made narrower.
  await animate(packet, { x: 0, y: 0 }, { duration: 0 });
}

/** Fades and slides an element in, the way items arrive in a diagram. */
export function arrive(element: Element, delay = 0): Promise<unknown> {
  return animate(
    element,
    { opacity: [0, 1], x: [-12, 0] },
    { duration: 0.35, delay, ease: "easeOut" },
  ).finished;
}

export interface Playable {
  /** Puts the diagram into its starting state. */
  rewind(): void;
  /**
   * Plays from the starting state to the final state. A newer play supersedes
   * this one: when `isCurrent()` turns false, return at the next step.
   */
  play(isCurrent: () => boolean): Promise<void>;
}

/**
 * Plays `diagram` the first time it scrolls into view, and again whenever its
 * Replay button is pressed or `restart` is called. Under reduced motion it
 * stays in its final state. Each play supersedes the one before it.
 */
export function playWhenVisible(root: HTMLElement, diagram: Playable): { restart: () => void } {
  const replay = root.querySelector<HTMLButtonElement>("[data-replay]");
  if (prefersReducedMotion()) {
    replay?.setAttribute("hidden", "");
    return { restart: () => undefined };
  }

  let generation = 0;
  const run = async () => {
    const mine = ++generation;
    const isCurrent = () => mine === generation;
    root.dataset.playing = "true";
    diagram.rewind();
    try {
      await diagram.play(isCurrent);
    } finally {
      if (isCurrent()) delete root.dataset.playing;
    }
  };

  diagram.rewind();
  const stop = inView(
    root,
    () => {
      void run();
      stop();
    },
    // Once its top is a third of the way up the screen, however tall it is: a
    // share of the figure itself may never fit on a short screen.
    { margin: "0px 0px -35% 0px" },
  );
  replay?.addEventListener("click", () => void run());
  return { restart: () => void run() };
}
