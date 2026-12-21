"use client";

import { useState } from "react";
import { projectArchive } from "../../lib/content";
import { ARCHIVE_FLOWS } from "./ArchiveFlow";

/** Past this many entries, collapse the rest behind "Show more". */
const THRESHOLD = 6;

/**
 * Work archive: smaller, internal company projects that don't get a full
 * case-study card. Always visible — a "show more" cap only kicks in once
 * the list grows past THRESHOLD. Each entry expands in place to its
 * write-up instead of linking to its own page.
 */
export default function Archive() {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const total = projectArchive.reduce((n, c) => n + c.projects.length, 0);
  const capped = total > THRESHOLD && !showAll;

  let remaining = capped ? THRESHOLD : Infinity;
  const companies = projectArchive
    .map((c) => {
      if (remaining <= 0) return { ...c, projects: [] };
      const visible = c.projects.slice(0, remaining);
      remaining -= visible.length;
      return { ...c, projects: visible };
    })
    .filter((c) => c.projects.length > 0);

  return (
    <div className="wrap pb-28">
      <div className="flex items-center gap-4 border-t border-[var(--line-strong)] py-5 mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
        <span>Archive</span>
        <span className="h-px flex-1 bg-[var(--line)]" />
        <span>{total} more, by company</span>
      </div>

      <div className="mt-4 space-y-10">
        {companies.map((c) => (
          <div key={c.company}>
            <p className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--dim)]">{c.company}</p>
            <ul className="mt-4 divide-y divide-[var(--line)] border-t border-[var(--line)]">
              {c.projects.map((p) => {
                const key = `${c.company}:${p.title}`;
                const isOpen = expanded === key;
                return (
                  <li key={key} className="py-4">
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : key)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <span className="text-[var(--fg)]">{p.title}</span>
                      <span className="mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted)] transition-colors hover:text-[var(--fg)]">
                        {isOpen ? "Close ↑" : "Read about it →"}
                      </span>
                    </button>
                    {isOpen && (
                      <div className="archive-in mt-3 flex flex-col gap-10 md:flex-row md:items-start">
                        <div className="md:w-1/2">
                          <p className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">{p.context}</p>
                          <p className="mt-4 text-[var(--fg-2)] leading-relaxed">{p.description}</p>
                          <p className="mt-5 text-[var(--fg)]">→ {p.outcome}</p>
                          {p.tech.length > 0 && (
                            <>
                              <p className="mt-6 mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">Tech</p>
                              <ul className="mt-2 flex flex-wrap gap-1.5">
                                {p.tech.map((t) => (
                                  <li key={t} className="border border-[var(--line-strong)] px-2 py-1 mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-2)]">
                                    {t}
                                  </li>
                                ))}
                              </ul>
                            </>
                          )}
                        </div>
                        {ARCHIVE_FLOWS[p.title] && (
                          <div className="archive-flow aspect-[360/300] w-full md:w-1/2">
                            <p className="mono text-[9.5px] uppercase tracking-[0.12em] text-[var(--muted)]">Simplified system flow</p>
                            <div className="relative mt-2 h-[calc(100%-18px)] border border-[var(--line)] bg-[var(--bg-2)] p-4">
                              {(() => {
                                const Flow = ARCHIVE_FLOWS[p.title];
                                return <Flow />;
                              })()}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {capped && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-6 mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)] transition-colors hover:text-[var(--fg)]"
        >
          Show {total - THRESHOLD} more →
        </button>
      )}
    </div>
  );
}
