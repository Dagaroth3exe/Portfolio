import { timeline } from "../../lib/content";
import CodeHeading from "./CodeHeading";

const month = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y * 12 + m - 1;
};
const START = month(timeline.from);
const SPAN = month(timeline.to) - START + 1;
const pct = (months: number) => `${((months / SPAN) * 100).toFixed(2)}%`;
const LANE = 120;

/** Work and study as bars on a real month scale. Scrolls sideways on narrow screens. */
export default function Timeline() {
  const januaries = Array.from({ length: SPAN }, (_, i) => i).filter((i) => i > 0 && (START + i) % 12 === 0);
  return (
    <section id="timeline" aria-labelledby="timeline-title" className="sheet flex flex-col gap-[30px]">
      <CodeHeading id="timeline-title" subject="timeline" call=".to_scale()" />
      <div className="overflow-x-auto px-1 pt-2.5" tabIndex={0} role="group" aria-label="Timeline, scrollable">
        <div className="relative mb-[60px] ml-2.5 mr-5 h-[480px] min-w-[1000px] border-b-[1.5px] border-l-[1.5px] border-[var(--fg)]">
          {januaries.map((i) => (
            <div
              key={i}
              className="absolute inset-y-0 border-l-[1.5px] border-dashed border-[var(--line-strong)]"
              style={{ left: pct(i) }}
            >
              <span className="mono absolute -bottom-10 -translate-x-1/2 whitespace-nowrap text-[15px] font-medium text-[var(--fg)]">
                Jan {Math.floor((START + i) / 12)}
              </span>
            </div>
          ))}
          {Array.from({ length: SPAN - 1 }, (_, i) => (
            <span
              key={i}
              className="absolute -bottom-1.5 h-3 border-l-[1.5px] border-[var(--fg)]"
              style={{ left: pct(i + 1) }}
              aria-hidden="true"
            />
          ))}
          <ol>
            {timeline.items.map((item, i) => {
              const from = month(item.from) - START;
              const to = month(item.to) - START + 1;
              const top = 20 + i * LANE;
              // A long bar carries its own label; otherwise it goes on whichever side has room
              const inside = to - from > SPAN / 2;
              const left = !inside && to > SPAN * 0.8;
              const label = inside
                ? { left: `calc(${pct(from)} + 20px)`, top: top + 3 }
                : left
                  ? { right: `calc(${pct(SPAN - from)} + 14px)`, top: top - 8 }
                  : { left: `calc(${pct(to)} + 28px)`, top: top - 8 };
              return (
                <li key={item.title}>
                  <div
                    className="extrude-10 absolute h-[60px] border-[1.5px] border-[var(--fg)]"
                    style={{ left: pct(from), width: pct(to - from), top, background: item.fill }}
                  />
                  <div className={`absolute ${left ? "max-w-[560px] text-right" : "max-w-[440px]"}`} style={label}>
                    <h3 className={`text-xl font-semibold leading-7 ${inside ? "text-white" : "text-[var(--fg)]"}`}>
                      {item.title}
                    </h3>
                    <p className={`leading-6 ${inside ? "text-white" : "text-[var(--green)]"}`}>{item.meta}</p>
                    {item.text && <p className="leading-6">{item.text}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
