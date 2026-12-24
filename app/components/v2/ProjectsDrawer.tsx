"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { projects, type Project } from "../../lib/content";
import { TLink } from "../Transition";
import ProjectCover from "../ui/ProjectCover";
import Archive from "./Archive";
import FileRow from "./FileRow";
import GlitchText from "./GlitchText";
import Measure from "./Measure";

/**
 * Work. Desktop: the projects as a stacked column of flat file tabs
 * (FileRow), all fully visible, with the chosen one's file — a terminal
 * card with the app footage — open beside it. On small screens: a plain
 * list of files.
 */
export default function ProjectsDrawer() {
  const [active, setActive] = useState(0);
  const n = projects.length;

  return (
    <section id="work" aria-labelledby="work-title" className="relative">
      <div className="wrap pt-28 md:pt-36">
        <SectionLabel n="01" title="Work" note={`${n} files`} />
        <h2 id="work-title" className="display mt-8 text-[clamp(2.8rem,6vw,6rem)] text-[var(--fg)]">
          <GlitchText text="Selected work." />
        </h2>
      </div>

      {/* Desktop: file list + the open file, side by side */}
      <div className="wrap mt-14 hidden grid-cols-12 items-start gap-10 pb-28 lg:grid">
        <div className="col-span-4">
          <FileRow items={projects} active={active} onChange={setActive} />
        </div>
        <div className="col-span-8">
          <div key={projects[active].slug} className="file-in">
            <FileCard project={projects[active]} index={active} total={n} />
          </div>
        </div>
      </div>

      {/* Mobile / tablet: list */}
      <ul className="wrap mt-12 space-y-8 pb-10 lg:hidden">
        {projects.map((p, i) => (
          <li key={p.slug}>
            <FileCard project={p} index={i} total={n} />
          </li>
        ))}
      </ul>

      <Archive />
    </section>
  );
}

/** `§ 01  rishabh@rp3:~$ cd ./work█ ──── note` — section labels read as shell prompts. */
export function SectionLabel({ n, title, note, cmd }: { n: string; title: string; note?: string; cmd?: string }) {
  return (
    <div className="flex items-center gap-4 mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
      <span className="text-[var(--fg)]">§ {n}</span>
      <span>
        <span className="text-[var(--dim)] normal-case">rishabh@rp3:~$</span> <span className="normal-case">{cmd ?? `cd ./${title.toLowerCase()}`}</span>
        <span className="sr-only"> — {title}</span>
        <span className="term-cursor ml-1 opacity-70" aria-hidden="true" />
      </span>
      <span className="h-px flex-1 bg-[var(--line-strong)]" />
      {note && <span>{note}</span>}
    </div>
  );
}

function FileCard({ project: p, index, total }: { project: Project; index: number; total: number }) {
  const vid = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.3 });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <article className="inv border border-[var(--line-strong)]">
      {/* Terminal header */}
      <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-4 py-2.5 mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
        <span>
          File {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")} — {p.slug}
          {p.video ? ".mp4" : p.image ? p.image.src.slice(p.image.src.lastIndexOf(".")) : ".svg"}
        </span>
        <span className="hidden sm:inline">{p.domain}</span>
      </div>

      <Measure axes="x" side="bottom" label={{ x: "W" }}>
        <div className="group/m relative aspect-[16/9] overflow-hidden bg-black">
          {p.video ? (
            <video
              ref={vid}
              className="absolute inset-0 h-full w-full object-cover grayscale contrast-[1.05] transition-[filter] duration-700 group-hover/m:grayscale-0"
              style={{ objectPosition: p.video.cardPosition ?? "center top" }}
              poster={p.video.poster}
              muted
              loop
              playsInline
              preload="metadata"
              aria-label={p.video.alt}
            >
              <source src={p.video.mp4} type="video/mp4" />
              {p.video.webm && <source src={p.video.webm} type="video/webm" />}
            </video>
          ) : p.image ? (
            <Image
              src={p.image.src}
              alt={p.image.alt}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className="object-cover object-top grayscale contrast-[1.05] transition-[filter] duration-700 group-hover/m:grayscale-0"
            />
          ) : (
            <ProjectCover project={p} art className="absolute inset-0 h-full w-full grayscale contrast-125 transition-[filter] duration-700 group-hover/m:grayscale-0" />
          )}
        </div>
      </Measure>

      <div className="grid gap-6 px-5 pb-6 pt-10 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">{p.subtitle}</p>
          <h3 className="display mt-2 text-[clamp(2.2rem,3.6vw,3.4rem)] text-[var(--fg)]">{p.title}</h3>
          <p className="mt-3 max-w-xl text-[var(--fg-2)] leading-snug">→ {p.outcome}</p>
          {p.live && (
            <a href={p.live} target="_blank" rel="noopener noreferrer" className="group/live mt-4 inline-flex flex-col gap-1">
              <span className="inline-flex items-center gap-2 mono text-[10px] uppercase tracking-[0.12em] text-[var(--fg)]">
                <span className="size-1.5 rounded-full bg-[#E21B2D] animate-pulse" aria-hidden="true" /> Live
              </span>
              <span className="text-[11px] text-[var(--muted)] underline decoration-[var(--line)] underline-offset-2 transition-colors group-hover/live:text-[var(--fg)]">
                {p.live.replace(/^https?:\/\//, "")}
              </span>
            </a>
          )}
          {p.metrics && (
            <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 mono text-[11px]">
              {p.metrics.slice(0, 3).map((m) => (
                <div key={m.label} className="flex items-baseline gap-2">
                  <dd className="text-[var(--fg)] text-base">{m.value}</dd>
                  <dt className="text-[var(--muted)] max-w-[14rem] truncate">{m.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </div>
        <TLink href={`/work/${p.slug}`} className="btn-v2 btn-v2--solid mono text-[11px] uppercase tracking-[0.12em] self-start md:self-end">
          Open file →
        </TLink>
      </div>
      <p className="border-t border-[var(--line)] px-5 py-2.5 mono text-[10px] uppercase tracking-[0.1em] text-[var(--dim)] truncate">
        {p.tech.join(" · ")}
      </p>
    </article>
  );
}
