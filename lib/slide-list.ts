/**
 * Slide numbers as one phrase: runs as ranges, the last two joined by the language's own word
 * ("4, 6 and 8", "1–3 and 5", "4、6、8"). Used wherever a line says which slides it is about
 * (persona fix round 2026-12-04b, items 4 and 6).
 */
export function slideList(slides: readonly number[], join: string, lastJoin: string): string {
  const ns = [...new Set(slides)].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < ns.length; ) {
    let j = i;
    while (j + 1 < ns.length && ns[j + 1] === ns[j] + 1) j++;
    parts.push(j > i ? `${ns[i]}–${ns[j]}` : `${ns[i]}`);
    i = j + 1;
  }
  return parts.length < 2 ? parts.join("") : parts.slice(0, -1).join(join) + lastJoin + parts[parts.length - 1];
}
