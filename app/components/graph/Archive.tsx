"use client";

import { useState } from "react";
import { archive } from "../../lib/content";
import { createFace, createLoan, createSoup, createSupport, createVault } from "../../lib/sketch/archive";
import CodeHeading from "./CodeHeading";
import SketchCanvas from "./SketchCanvas";

const FIGURES = { vault: createVault, support: createSupport, loan: createLoan, face: createFace, soup: createSoup };

/**
 * Internal work as plain rows. Hovering a row (or focusing its name) slides
 * its animation in beside the text; touch screens get a dropdown per project,
 * all shut to begin with. The visibility rules live in globals.css under `.archive-row`.
 */
export default function Archive() {
  const [open, setOpen] = useState<string[]>([]);

  const toggle = (id: string) => setOpen((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));

  return (
    <section id="archive" aria-labelledby="archive-title" className="sheet flex flex-col gap-[30px]">
      <CodeHeading id="archive-title" subject="archive" call=".play()" />
      <p className="max-w-[680px] text-[19px] leading-[30px]">{archive.intro}</p>
      <ul className="border-t border-[var(--line)]">
        {archive.items.map((item, i) => (
          <li key={item.figure} className={`archive-row ${open.includes(item.figure) ? "is-open" : ""}`}>
            <span
              className="mono w-7 flex-none text-[15px] font-medium leading-[30px] text-[var(--green)]"
              aria-hidden="true"
            >
              {i + 1}
            </span>
            <h3 className="archive-title">
              <button type="button" aria-describedby={`archive-${item.figure}`} onClick={() => toggle(item.figure)}>
                {item.title}
              </button>
            </h3>
            <div className="archive-text">
              <p className="text-[17px] leading-[26px]">{item.text}</p>
              <p className="mono mt-1 text-[13px] font-medium leading-5 text-[var(--green)]">{item.tech}</p>
            </div>
            <span className="archive-hint mono" aria-hidden="true">
              <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor">
                <path d="M1 1L11 7L1 13Z" />
              </svg>
              play
            </span>
            <span id={`archive-${item.figure}`} className="sr-only">
              Animation: {item.alt}
            </span>
            <button
              type="button"
              className="archive-drop mono"
              aria-expanded={open.includes(item.figure)}
              aria-label={`${item.title} animation`}
              onClick={() => toggle(item.figure)}
            >
              {open.includes(item.figure) ? "Hide animation" : "Play animation"}
              <svg
                width="16"
                height="10"
                viewBox="0 0 16 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M1.5 1.5L8 8L14.5 1.5" />
              </svg>
            </button>
            <div className="archive-preview" aria-hidden="true">
              <SketchCanvas make={FIGURES[item.figure]} label={item.alt} className="h-[290px]" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
