"use client";

import { useId, useState } from "react";
import type { Unit } from "@/lib/portfolio-split";
import { pageRanges } from "@/lib/portfolio-split";
import type { PortfolioLangChrome, PortfolioStrandVM } from "@/lib/portfolio-view";
import { fillTemplate } from "@/lib/viewmodel";
import { boardHref } from "@/lib/boards";

/** Navigation only. These choices never change a unit's kind, selected parts, text or run queue. */
export function PortfolioImageHandoff({ units, selectionOf, strands, lang, copy }: {
  units: Unit[]; selectionOf: (unit: Unit) => string[]; strands: PortfolioStrandVM[];
  lang: "en" | "zh"; copy: PortfolioLangChrome;
}) {
  const id = useId();
  const [destinations, setDestinations] = useState<Record<string, string>>({});
  const pages = units.filter(unit => unit.images > 0);
  if (!pages.length) return null;
  const eligible = strands.filter(strand => strand.scanned && strand.imageCapability?.[lang]);
  const grouped = eligible.map(strand => ({ strand, pages: [...new Set(pages.filter(unit =>
    unit.kind === "image_only" ? destinations[unit.id] === strand.id : selectionOf(unit).includes(strand.id)
  ).map(unit => unit.page))] })).filter(group => group.pages.length);
  return <section className="space-y-3 border-t border-line pt-5" data-portfolio-images>
    <p>{copy.refresh["portfolio.textOnly"]}</p>
    <p className="text-sm text-muted">{fillTemplate(copy.refresh["portfolio.uncheckedPages"], { pages: pageRanges([...new Set(pages.map(unit => unit.page))]) })}</p>
    {pages.filter(unit => unit.kind === "image_only").map(unit => <div key={unit.id} className="flex flex-wrap items-center gap-3">
      <label htmlFor={`${id}-${unit.id}`} className="text-sm">{fillTemplate(copy.copy.slide_label, { n: String(unit.page) })} · {copy.refresh["portfolio.chooseImagePart"]}</label>
      <select id={`${id}-${unit.id}`} className="field min-h-11 max-w-full px-3 py-2" value={destinations[unit.id] ?? ""} onChange={event => setDestinations(old => ({ ...old, [unit.id]: event.target.value }))}>
        <option value="">{copy.copy.option_none}</option>
        {eligible.map(strand => <option key={strand.id} value={strand.id}>{strand.label[lang]}</option>)}
      </select>
    </div>)}
    {grouped.map(({ strand, pages: numbers }) => <div key={strand.id} className="border-l-2 border-line pl-4">
      <p className="font-semibold">{strand.label[lang]}</p>
      <p className="text-sm text-muted">{fillTemplate(copy.refresh["portfolio.uncheckedPages"], { pages: pageRanges(numbers) })}</p>
      {strand.imageCapability?.[lang]?.lines.map(line => <p key={line} className="text-sm text-muted">{line}</p>)}
      <a className="btn btn-secondary my-2" href={boardHref(strand.id, lang, "images")}>{copy.refresh["portfolio.addImages"]}</a>
    </div>)}
    <p className="text-sm text-muted">{copy.refresh["portfolio.reselect"]}</p>
  </section>;
}
