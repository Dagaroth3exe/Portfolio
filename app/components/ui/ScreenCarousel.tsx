"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { ProjectScreen, ProjectVideo } from "../../lib/content";
import InViewVideo from "./InViewVideo";

/**
 * The app's screens as a swipeable carousel: a scroll-snap track, so touch and
 * trackpad work natively, plus arrows, arrow keys and thumbnails. The demo
 * video, when there is one, is the first slide and plays only while visible.
 */
export default function ScreenCarousel({
  title,
  screens,
  video,
}: {
  title: string;
  screens: ProjectScreen[];
  video?: ProjectVideo;
}) {
  const track = useRef<HTMLDivElement>(null);
  const thumbs = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const slides = [
    ...(video ? [{ key: video.mp4, label: "Demo", thumb: video.poster, video }] : []),
    ...screens.map((s) => ({ key: s.src, label: s.label, thumb: s.src, screen: s })),
  ];
  const n = slides.length;

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const to = (i + n) % n;
    // Slide to a neighbour; cut straight to anything further, including the wrap-around
    const near = Math.abs(to - active) === 1;
    el.scrollTo({ left: to * el.clientWidth, behavior: near && !reduced ? "smooth" : "instant" });
  };

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i === active) return;
    setActive(i);
    // Keep the active thumbnail in view without moving the page itself
    const strip = thumbs.current;
    const t = strip?.children[i] as HTMLElement | undefined;
    if (strip && t) strip.scrollTo({ left: t.offsetLeft - (strip.clientWidth - t.clientWidth) / 2, behavior: "smooth" });
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    go(active + (e.key === "ArrowRight" ? 1 : -1));
  };

  const arrow =
    "grid size-11 place-items-center border border-[var(--line-strong)] text-[var(--fg)] transition-colors hover:bg-[var(--fg)] hover:text-[var(--bg)]";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={`${title} screens`} onKeyDown={onKeyDown}>
      <div
        ref={track}
        onScroll={onScroll}
        tabIndex={0}
        aria-label={`${title} screens, use the left and right arrow keys`}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain border border-[var(--line-strong)] bg-[#0b0b0b] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((s, i) => (
          <div
            key={s.key}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.label}`}
            className="relative aspect-[16/10] w-full flex-none snap-center"
          >
            {"video" in s ? (
              <InViewVideo video={s.video} className="absolute inset-0 h-full w-full object-contain" />
            ) : (
              <Image
                src={s.screen.src}
                alt={s.screen.alt}
                fill
                sizes="(min-width: 1600px) 1500px, 100vw"
                className="object-contain"
              />
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="label text-[var(--fg)]" aria-live="polite">
          {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} — {slides[active].label}
        </p>
        <div className="flex gap-2">
          <button type="button" className={arrow} onClick={() => go(active - 1)} aria-label="Previous screen">←</button>
          <button type="button" className={arrow} onClick={() => go(active + 1)} aria-label="Next screen">→</button>
        </div>
      </div>

      <div ref={thumbs} className="relative mt-4 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map((s, i) => (
          <button
            key={s.key}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${s.label}`}
            aria-current={i === active}
            className={`relative aspect-[16/10] w-24 flex-none overflow-hidden border transition-opacity md:w-32 ${
              i === active ? "border-[var(--fg)] opacity-100" : "border-[var(--line-strong)] opacity-50 hover:opacity-100"
            }`}
          >
            <Image src={s.thumb} alt="" fill sizes="128px" className="object-cover object-top" />
          </button>
        ))}
      </div>
    </div>
  );
}
