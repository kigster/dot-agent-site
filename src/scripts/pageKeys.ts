/**
 * Left and right arrows follow the footer's previous and next links. A key that
 * already means something where it was pressed is left alone.
 */
const PAGES: Readonly<Record<string, "prev" | "next">> = { ArrowLeft: "prev", ArrowRight: "next" };

/** Where the arrows have a job of their own. */
const TAKEN = "input, textarea, select, [contenteditable], [role='tablist'], [popover]";

type KeyPress = Pick<
  KeyboardEvent,
  "key" | "altKey" | "ctrlKey" | "metaKey" | "shiftKey" | "repeat" | "defaultPrevented"
>;

/**
 * Which page a key asks for. With a modifier it is the browser's, such as Alt and
 * Left for Back, and a key held down would run through one page after another.
 */
export function pageFor(press: KeyPress): "prev" | "next" | undefined {
  const { key, altKey, ctrlKey, metaKey, shiftKey, repeat, defaultPrevented } = press;
  if (altKey || ctrlKey || metaKey || shiftKey || repeat || defaultPrevented) return undefined;
  return PAGES[key];
}

/** Whether the element, or one around it, scrolls sideways, as a zoomed page or a long line does. */
function scrollsSideways(start: Element): boolean {
  for (let element: Element | null = start; element; element = element.parentElement) {
    const scrolls =
      element === element.ownerDocument.documentElement ||
      /auto|scroll/.test(getComputedStyle(element).overflowX);
    if (scrolls && element.scrollWidth > element.clientWidth) return true;
  }
  return false;
}

export function attachPageKeys(root: Document): void {
  root.addEventListener("keydown", (event) => {
    const rel = pageFor(event);
    const target = event.target instanceof Element ? event.target : root.documentElement;
    if (!rel || target.closest(TAKEN) || root.querySelector(":popover-open")) return;
    // Pinch zoom leaves every width as it was, and the arrows pan what it enlarged.
    if ((window.visualViewport?.scale ?? 1) > 1.01 || scrollsSideways(target)) return;
    root.querySelector<HTMLAnchorElement>(`footer a[rel="${rel}"]`)?.click();
  });
}
