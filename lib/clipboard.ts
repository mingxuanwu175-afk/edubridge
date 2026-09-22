/**
 * Copying, without a throw reaching the page (fix round F1). The clipboard API
 * rejects on an insecure origin, in a browser that withholds permission, and in
 * any view where the document is not focused. The old code called `.catch(() => {})`
 * and the button then said nothing at all, so a student could not tell whether
 * the copy had worked.
 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
