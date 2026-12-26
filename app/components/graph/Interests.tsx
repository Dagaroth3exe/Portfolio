"use client";

import { useState, useSyncExternalStore } from "react";
import { interests } from "../../lib/content";
import { Lap } from "../../lib/sketch/lap";
import CodeHeading from "./CodeHeading";
import SketchCanvas from "./SketchCanvas";

/** One lap, one interest per turn: the car, the carousel and the text all follow the same selection. */
export default function Interests() {
  const [lap] = useState(() => new Lap([...interests]));
  const selected = useSyncExternalStore(lap.selected.subscribe, lap.selected.get, () => 0);
  const playing = useSyncExternalStore(lap.playing.subscribe, lap.playing.get, () => true);
  const item = interests[selected];
  const built = "built" in item ? item.built : null;

  return (
    <section
      id="interests"
      aria-labelledby="interests-title"
      className="sheet flex flex-col gap-[30px] overflow-hidden"
    >
      <CodeHeading id="interests-title" subject="interests" call=".lap()" />
      <div className="flex flex-wrap items-center gap-x-[50px] gap-y-[30px]">
        <div className="min-w-0 flex-[1.45_1_440px] max-sm:basis-full">
          <SketchCanvas
            make={lap.circuit}
            drag
            label={`A circuit with ${interests.length} numbered turns, one per interest, and a racing car driving to the current one`}
            className="h-[clamp(210px,28vw,390px)] cursor-pointer"
          />
        </div>
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-4 max-sm:basis-full">
          <div aria-live={playing ? "off" : "polite"} className="flex flex-col gap-2.5">
            <p className="mono text-[15px] font-medium text-[var(--green)]">
              turn {selected + 1} of {interests.length}
            </p>
            <h3 className="text-[38px] font-semibold leading-[46px] tracking-[-0.02em] text-[var(--fg)]">
              {item.label}
            </h3>
            <p className="min-h-28 text-lg leading-7">
              {item.text}
              <span className="block">
                <span className="mono text-[15px] font-medium text-[var(--green)]">
                  {built ? "built =" : "repo = None"}
                </span>{" "}
                {built ?? "Purely off the clock."}
              </span>
            </p>
          </div>
          <div className="flex flex-wrap gap-3.5">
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
      </div>
      <div className="mx-[calc(-1*var(--sheet-pad))]">
        <SketchCanvas
          make={lap.reel}
          label="A moving carousel of animated drawings, one per interest"
          className="h-[340px] cursor-grab"
        />
      </div>
      <div role="group" aria-label="Jump to an interest" className="flex flex-wrap justify-center gap-2.5">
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
    </section>
  );
}
