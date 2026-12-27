"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { interests } from "../../lib/content";
import { Lap } from "../../lib/sketch/lap";
import { TLink } from "../Transition";
import CodeHeading from "./CodeHeading";
import SketchCanvas from "./SketchCanvas";

/** One lap, one interest per turn: the car, the carousel and the text all follow the same selection. */
export default function Interests() {
  const [lap] = useState(() => new Lap([...interests]));
  const selected = useSyncExternalStore(lap.selected.subscribe, lap.selected.get, () => 0);
  const playing = useSyncExternalStore(lap.playing.subscribe, lap.playing.get, () => true);
  const item = interests[selected];
  const built = "built" in item ? item.built : null;
  const link = "link" in item ? item.link : null;
  const chips = useRef<HTMLDivElement>(null);

  // On phones the chips are one sliding row; keep the current one in view without moving the page
  useEffect(() => {
    const row = chips.current;
    const chip = row?.children[selected] as HTMLElement | undefined;
    if (!row || !chip) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollTo({
      left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2,
      behavior: still ? "instant" : "smooth",
    });
  }, [selected]);

  return (
    <section
      id="interests"
      aria-labelledby="interests-title"
      className="sheet flex flex-col gap-[30px] overflow-hidden"
    >
      <CodeHeading id="interests-title" subject="interests" call=".lap()" />
      <div className="lap">
        <SketchCanvas
          make={lap.circuit}
          drag
          label={`A circuit with ${interests.length} numbered turns, one per interest, and a racing car driving to the current one`}
          className="h-[52vw] cursor-pointer [grid-area:track] md:h-[clamp(210px,28vw,390px)]"
        />
        <div className="flex min-w-0 flex-col gap-4 [grid-area:text]">
          <div aria-live={playing ? "off" : "polite"} className="flex flex-col gap-2.5">
            <p className="mono text-[15px] font-medium text-[var(--green)]">
              turn {selected + 1} of {interests.length}
            </p>
            <h3 className="text-[34px] font-semibold leading-[42px] lg:text-[38px] lg:leading-[46px] tracking-[-0.02em] text-[var(--fg)]">
              {item.label}
            </h3>
            <p className="min-h-[140px] text-lg leading-7 md:min-h-28">
              {item.text}
              <span className="block">
                <span className="mono text-[15px] font-medium text-[var(--green)]">
                  {built ? "built =" : "repo = None"}
                </span>{" "}
                {built ?? "Purely off the clock."}
              </span>
              {link && (
                <TLink
                  href={link.href}
                  className="mt-1 inline-flex min-h-11 items-center font-medium text-[var(--fg)] underline underline-offset-4"
                >
                  {link.label}
                </TLink>
              )}
            </p>
          </div>
          <div className="lap-keys">
            <button type="button" className="key key--raised" onClick={lap.back}>
              Back
            </button>
            <button type="button" className="key key--green" onClick={lap.next}>
              Next turn
            </button>
            {/* Nothing plays by itself with reduced motion, so there is nothing to pause */}
            <button
              type="button"
              className="key key--bare min-w-[90px] justify-center motion-reduce:!hidden"
              onClick={lap.toggle}
              aria-label={`${playing ? "Pause" : "Play"} the carousel`}
            >
              {playing ? "Pause" : "Play"}
            </button>
          </div>
        </div>
        <div className="mx-[calc(-1*var(--sheet-pad))] [grid-area:reel]">
          <SketchCanvas
            make={lap.reel}
            label="A moving carousel of animated drawings, one per interest"
            className="h-[310px] cursor-grab md:h-[340px]"
          />
        </div>
        <div ref={chips} role="group" aria-label="Jump to an interest" className="lap-chips">
          {interests.map((x, i) => (
            <button
              key={x.label}
              type="button"
              className="chip-key"
              aria-pressed={i === selected}
              onClick={() => lap.go(i)}
            >
              {x.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
