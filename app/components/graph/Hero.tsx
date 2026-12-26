"use client";

import { useState, useSyncExternalStore } from "react";
import { aim, person, scaleNote, sheetFields } from "../../lib/content";
import { createLoss } from "../../lib/sketch/loss";
import { NamePlot } from "../../lib/sketch/name";
import { TLink } from "../Transition";
import SketchCanvas from "./SketchCanvas";

const NO_POINTS: number[][] = [];

/** The name plotted straight on the mat, then the aim on the first sheet. */
export default function Hero() {
  const [plot] = useState(() => new NamePlot([person.first.toUpperCase(), person.last.toUpperCase()]));
  const count = useSyncExternalStore(plot.points.subscribe, plot.points.get, () => NO_POINTS).length;
  const hint =
    count === 0
      ? "Click my name to plot a point."
      : count === 1
        ? "One more and I can fit a line."
        : `${count} points. Yes, that is real least squares.`;

  return (
    <section id="home" aria-label="Introduction">
      <h1 className="sr-only">
        {person.name}, {person.role}
      </h1>
      <div className="relative z-[2]">
        <dl className="mono mt-2.5 flex flex-wrap gap-x-[30px] gap-y-1.5 font-medium">
          {sheetFields.map(([k, value]) => (
            <div
              key={k}
              className="flex flex-[1_1_180px] items-baseline gap-2.5 border-b border-white/60 leading-[30px]"
            >
              <dt className="text-sm text-[var(--mat-muted)]">{k} =</dt>
              <dd className="whitespace-nowrap text-white">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="relative">
          <SketchCanvas
            make={plot.figure}
            label={`${person.name}, drawn as three-dimensional block letters on the graph squares`}
            className="-ml-5 h-[clamp(150px,39vw,530px)] !w-[calc(100%+40px)] max-w-none cursor-crosshair"
          />
          <p className="mono w-max rounded border-[1.5px] border-white bg-[var(--mat)] px-4 py-3 text-[15px] font-medium leading-[25px] text-white max-[1100px]:mt-2.5 min-[1101px]:absolute min-[1101px]:right-0 min-[1101px]:top-9">
            <span className="block text-[var(--mat-muted)]"># scale</span>
            {scaleNote.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-[18px] gap-y-2.5 pt-2.5">
          <p className="mono font-medium leading-[30px] text-white" aria-live="polite">
            {hint}
          </p>
          <button type="button" className="key" onClick={plot.addRandom}>
            Plot one for me
          </button>
          {count > 0 && (
            <button type="button" className="key key--bare !text-white" onClick={plot.clear}>
              Rub it out
            </button>
          )}
        </div>
      </div>

      <div className="sheet flex flex-wrap items-center gap-x-[60px] gap-y-[30px]">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5">
          <div>
            <p className="mono text-lg font-medium leading-[34px] text-[var(--green)]"># aim</p>
            <h2 className="text-balance text-[clamp(36px,4.7vw,60px)] font-semibold leading-[1.08] tracking-[-0.03em] text-[var(--fg)]">
              {aim.title}
            </h2>
          </div>
          <p className="max-w-[560px] text-[19px] leading-[30px]">{aim.text}</p>
          <div className="flex flex-wrap gap-[18px] pt-2.5">
            <TLink href="#work" className="key key--green">
              See the experiments
            </TLink>
            <TLink href="#contact" className="key key--raised">
              Get in touch
            </TLink>
          </div>
        </div>
        <figure className="min-w-0 flex-[1_1_440px]">
          <SketchCanvas
            make={createLoss}
            drag
            label="A three-dimensional loss surface with a red ball rolling down to the minimum"
            className="h-[350px] cursor-grab"
          />
          <figcaption className="text-balance text-center text-[17px] leading-[27px]">{aim.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}
