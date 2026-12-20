/**
 * Wires every `.copy-button[data-copy]` to the Clipboard API. The label
 * changes to "Copied" for two seconds so the action confirms itself.
 */
const CONFIRMATION_MILLISECONDS = 2000;

export function attachCopyButtons(root: ParentNode): void {
  root.querySelectorAll<HTMLButtonElement>(".copy-button[data-copy]").forEach((button) => {
    if (button.dataset.wired) return;
    button.dataset.wired = "true";
    button.addEventListener("click", () => copyFrom(button));
  });
}

async function copyFrom(button: HTMLButtonElement): Promise<void> {
  const label = button.querySelector(".copy-button__text");
  try {
    await navigator.clipboard.writeText(button.dataset.copy ?? "");
    button.dataset.copied = "true";
    if (label) label.textContent = "Copied";
  } catch {
    if (label) label.textContent = "Select and copy";
  }
  window.setTimeout(() => {
    delete button.dataset.copied;
    if (label) label.textContent = "Copy";
  }, CONFIRMATION_MILLISECONDS);
}
