/**
 * Arrow keys for the header's menus. The browser opens a menu, closes it on
 * Escape or a click elsewhere, and gives the focus back; this adds the arrows,
 * closes a menu the focus has left, and closes them all when the page is left,
 * because Back may bring the page up again as it was.
 */
const STEPS: Readonly<Record<string, number>> = { ArrowDown: 1, ArrowUp: -1 };

/** Where a key moves the focus among `count` links; undefined leaves it alone. */
export function nextFocus(key: string, current: number, count: number): number | undefined {
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  const step = STEPS[key];
  return step === undefined ? undefined : (current + step + count) % count;
}

export function attachMenuKeys(root: Document): void {
  window.addEventListener("pagehide", () => {
    root.querySelectorAll<HTMLElement>("[data-menu]").forEach((menu) => menu.hidePopover());
  });
  root.querySelectorAll<HTMLElement>("[data-menu]").forEach((menu) => {
    const button = root.querySelector<HTMLButtonElement>(`[popovertarget="${menu.id}"]`);
    const links = () =>
      [...menu.querySelectorAll<HTMLElement>("a, summary")].filter((link) =>
        link.checkVisibility(),
      );

    button?.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowDown") return;
      event.preventDefault();
      if (!menu.matches(":popover-open")) button.click();
      links()[0]?.focus();
    });
    menu.addEventListener("keydown", (event) => {
      const all = links();
      const next = nextFocus(event.key, all.indexOf(root.activeElement as HTMLElement), all.length);
      if (next === undefined) return;
      event.preventDefault();
      all[next].focus();
    });
    menu.addEventListener("focusout", ({ relatedTarget }) => {
      const target = relatedTarget as Node | null;
      if (target && target !== button && !menu.contains(target)) menu.hidePopover();
    });
  });
}
