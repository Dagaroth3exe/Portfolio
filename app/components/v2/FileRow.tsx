"use client";

import { useRef } from "react";
import Image from "next/image";
import type { Project } from "../../lib/content";
import ProjectCover from "../ui/ProjectCover";

/**
 * Projects as a stacked column of flat file rows. Every project is always
 * fully visible, one above the next — nothing overlaps or hides behind
 * another row. Click (or ↑ ↓) to pick the active one, which opens beside it.
 */
export default function FileRow({
  items,
  active,
  onChange,
}: {
  items: Project[];
  active: number;
  onChange: (i: number) => void;
}) {
  const list = useRef<HTMLDivElement>(null);
  const n = items.length;

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = (active + (e.key === "ArrowDown" ? 1 : -1) + n) % n;
      onChange(next);
      list.current?.querySelectorAll<HTMLButtonElement>(".file-tab")[next]?.focus();
    }
  };

  return (
    <div
      ref={list}
      className="file-row"
      onKeyDown={onKey}
      role="listbox"
      aria-label="Projects"
      aria-orientation="vertical"
    >
      {items.map((p, i) => (
        <button
          key={p.slug}
          type="button"
          role="option"
          aria-selected={i === active}
          aria-label={`${p.number} ${p.title} — ${p.subtitle}${p.live ? ", live" : ""}`}
          className={`file-tab ${i === active ? "is-active" : ""}`}
          onClick={() => onChange(i)}
        >
          {/* The app's dashboard, or the project's own mark when it has no screens. */}
          <span className="file-tab-cover">
            {p.screens ? (
              <Image src={p.screens[0].src} alt="" fill sizes="96px" className="object-cover object-top" />
            ) : (
              <ProjectCover project={p} art className="h-full w-full" />
            )}
          </span>
          <span className="file-tab-body">
            <span className="file-tab-num">
              FILE {p.number}
              {p.live && (
                <span className="file-tab-live-dot">
                  <span className="size-1 rounded-full bg-[#E21B2D] animate-pulse" aria-hidden="true" /> Live
                </span>
              )}
            </span>
            <span className="file-tab-title">{p.title}</span>
            <span className="file-tab-sub truncate">{p.subtitle}</span>
          </span>
        </button>
      ))}
    </div>
  );
}
