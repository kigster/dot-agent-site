import { animate as start, type AnimationOptions, type DOMKeyframesDefinition } from "motion";

/**
 * Shared helpers for the site's diagrams. Every diagram is static HTML in its
 * final state, and stays so until a visitor presses Replay. Only the film on
 * the home page also plays by itself, once in a visit.
 */

export const prefersReducedMotion = (): boolean =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * A page holds one diagram, so one play runs at a time. When it is ended its
 * animations stop, and what it was waiting for never comes, so an ended play
 * changes nothing more.
 */
let currentPlay = 0;
const running = new Set<{ complete(): void }>();

function endPlay(): void {
  currentPlay += 1;
  running.forEach((animation) => animation.complete());
  running.clear();
}

/** Waits for `event`, and for ever when the play has ended by then. */
function whilePlaying(event: PromiseLike<unknown>): Promise<void> {
  const play = currentPlay;
  return new Promise((resolve) => void event.then(() => play === currentPlay && resolve()));
}

export const pause = (milliseconds: number): Promise<void> =>
  whilePlaying(new Promise((resolve) => window.setTimeout(resolve, milliseconds)));

/** Motion's `animate`, for one step of a play. */
export function animate(
  target: Element | Element[],
  keyframes: DOMKeyframesDefinition,
  options: AnimationOptions,
): Promise<void> {
  const animation = start(target, keyframes, options);
  running.add(animation);
  return whilePlaying(animation.finished.then(() => running.delete(animation)));
}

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
export function arrive(element: Element, delay = 0): Promise<void> {
  return animate(
    element,
    { opacity: [0, 1], x: [-12, 0] },
    { duration: 0.35, delay, ease: "easeOut" },
  );
}

export interface Playable {
  /** Puts the diagram into its starting state. */
  rewind(): void;
  /** Plays from the starting state to the final state. */
  play(): Promise<void>;
}

export interface Player {
  /** Ends a play and shows the final state. */
  finish(): Promise<void>;
  play(): Promise<void>;
}

const STATE_ATTRIBUTES = ["style", "data-state", "data-lit", "data-verdict"];

/** Remembers a finished diagram; the returned function brings it back as it was. */
function remember(root: HTMLElement): () => void {
  const saved = [...root.querySelectorAll<HTMLElement | SVGElement>("*")].map((element) => ({
    element,
    values: STATE_ATTRIBUTES.map((name) => element.getAttribute(name)),
  }));
  const known = new Set<Element>(saved.map(({ element }) => element));
  return () => {
    root.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    root.querySelectorAll("*").forEach((element) => known.has(element) || element.remove());
    saved.forEach(({ element, values }) =>
      STATE_ATTRIBUTES.forEach((name, index) => {
        const value = values[index];
        if (value === null) element.removeAttribute(name);
        else element.setAttribute(name, value);
      }),
    );
  };
}

/**
 * Plays `diagram` when its Replay button is pressed, not by itself: a page
 * shows what it has to say at once. (`playOnceInView` is the exception.) Each
 * play supersedes the one before it.
 * `finish` ends a play and shows the final state, as leaving the page does,
 * because Back may bring the page up again as it was. Under reduced motion
 * there is nothing to replay.
 */
export function playOnRequest(root: HTMLElement, diagram: Playable): Player {
  const replay = root.querySelector<HTMLButtonElement>("[data-replay]");
  if (prefersReducedMotion()) {
    replay?.setAttribute("hidden", "");
    return { finish: () => Promise.resolve(), play: () => Promise.resolve() };
  }

  let restore: (() => void) | undefined;
  const finish = async () => {
    endPlay();
    restore?.();
    delete root.dataset.playing;
    // Motion writes the last values of an ended animation in the next frame.
    const play = currentPlay;
    await new Promise(requestAnimationFrame);
    if (play === currentPlay) restore?.();
  };
  const run = async () => {
    const ended = finish();
    const play = currentPlay;
    await ended;
    if (play !== currentPlay) return;
    restore ??= remember(root);
    root.dataset.playing = "true";
    try {
      diagram.rewind();
      await diagram.play();
    } finally {
      // Also when a play fails half way: nothing may stay hidden.
      if (play === currentPlay) void finish();
    }
  };

  // The button of a long play ends it while it runs.
  replay?.addEventListener("click", () => {
    const ends = replay.hasAttribute("data-skippable") && root.dataset.playing;
    void (ends ? finish() : run());
  });
  window.addEventListener("pagehide", () => void finish());
  return { finish, play: run };
}

/** The session's memory, which a browser that blocks site data refuses. */
function remembered(key: string): boolean {
  try {
    return sessionStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function rememberInSession(key: string): void {
  try {
    sessionStorage.setItem(key, "true");
  } catch {
    // Then it plays again on the next visit to the page.
  }
}

/**
 * Plays a diagram by itself when enough of it is first in view, once in a
 * visit: `key` remembers it in the session. Pressing Replay first counts too.
 */
export function playOnceInView(root: HTMLElement, player: Player, key: string): void {
  if (prefersReducedMotion() || remembered(key)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      stop();
      void player.play();
    },
    { threshold: 0.35 },
  );
  const stop = () => {
    observer.disconnect();
    rememberInSession(key);
  };
  root.querySelector("[data-replay]")?.addEventListener("click", stop);
  observer.observe(root);
}
