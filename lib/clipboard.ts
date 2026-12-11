/**
 * Clipboard helper with layered fallbacks.
 *
 * The async Clipboard API is blocked inside sandboxed preview iframes
 * (permissions policy — crbug.com/414348233), so fall back to the legacy
 * `execCommand("copy")` path, which still works from a user gesture in
 * most embedded contexts. Never throws — callers get a boolean.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  /* 1. Async Clipboard API (fast path in normal browsers). */
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Blocked by permissions policy — fall through. */
  }

  /* 2. Legacy path: off-screen textarea + execCommand("copy"). */
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand("copy");
    textarea.remove();
    return copied;
  } catch {
    return false;
  }
}
