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

/** Which page a key asks for; with a modifier it is the browser's, such as Alt and Left for Back. */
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
    const target = event.target as Element;
    if (!rel || target.closest(TAKEN) || root.querySelector(":popover-open")) return;
    if (scrollsSideways(target)) return;
    root.querySelector<HTMLAnchorElement>(`footer a[rel="${rel}"]`)?.click();
  });
}
