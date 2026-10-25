/**
 * A2 fix round 2, V2 (R20): a line of the scanned draft that stands for a
 * picture the tool cannot read. Sophie's draft ended on a photo caption and
 * nothing on the site said a word about it.
 *
 * Only one shape counts: a line that starts, ignoring case, with [Image,
 * [Photo, [Picture or [Screenshot — a photo is never text, wherever the rest
 * of the draft is — where the word stands for a picture: it is followed, after
 * an optional number, by a colon, the closing bracket, or a dash with a space
 * before it ("[Photo: my desk]", "[Image 1]", "[Photos 1-3: …]", "[Image -
 * my desk]"). The second truth check found the word used as a topic or a
 * modifier, where the sentence would be false: "[Picture frame survey: …]",
 * "[Image quality]", "[Picture-frame survey: …]", "[Image of our school: …]".
 * So no compound with a hyphen, and nothing on "of" ("[picture of the lamp]"
 * goes unnoticed; when in doubt, nothing). A line holding a web address is
 * left alone too. The wider
 * triggers the order first named (a [Diagram or [Figure line, "see attached",
 * a mind map one is sent to) were held by the truth check: read by their words
 * alone they fire on plans that only say they will make a mind map, or whose
 * mind map is written out elsewhere in the same draft (registered R39).
 * The first such line is returned (over 80 characters, cut with "…"), or null.
 */
const PICTURE = /^\s*\[(?:image|photo|picture|screenshot)s?\b(?:\s*\d+(?:\s*[-–]\s*\d+)?)?(?:\s*[:：\]]|\s+[-–—]\s)/i;
const URL = /\bhttps?:\/\/|\bwww\./i;
const MAX = 80;

function clip(line: string): string {
  const chars = Array.from(line.trim());
  return chars.length > MAX ? `${chars.slice(0, MAX).join("")}…` : chars.join("");
}

/**
 * What is inside the line's brackets (to the first closing bracket, or to the
 * line's end) ends in a question mark: a research question, not a caption
 * ("[Image: how do pupils see our school?]", where "Image" means reputation).
 * The architect's ruling after the second truth check.
 */
function bracketAsks(line: string): boolean {
  const open = line.indexOf("[");
  const close = line.indexOf("]", open + 1);
  const inside = (close === -1 ? line.slice(open + 1) : line.slice(open + 1, close)).trim();
  return /[?？]$/.test(inside);
}

export function pointerLine(text: string): string | null {
  for (const line of text.split(/\r?\n/)) {
    if (PICTURE.test(line) && !URL.test(line) && !bracketAsks(line)) return clip(line);
  }
  return null;
}

/** The result page's line on a board that declares one: none without a scanned text or such a line. */
export function pointerNotice(template: string | undefined, scannedText: string | undefined): string | null {
  if (!template || scannedText === undefined) return null;
  const line = pointerLine(scannedText);
  return line === null ? null : template.split("{line}").join(line);
}
