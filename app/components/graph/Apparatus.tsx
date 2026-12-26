import { apparatus } from "../../lib/content";
import CodeHeading from "./CodeHeading";
import VoiceStrip from "./VoiceStrip";

export default function Apparatus() {
  return (
    <section id="apparatus" aria-labelledby="apparatus-title" className="sheet flex flex-col gap-[30px]">
      <CodeHeading id="apparatus-title" subject="import" call=" apparatus" />
      <VoiceStrip />
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 md:grid-cols-3 md:gap-x-[30px] lg:grid-cols-5">
        {apparatus.map((g) => (
          <div key={g.group} className="min-w-0">
            <h3 className="mono mb-2 text-base font-medium leading-6 md:text-[17px] md:leading-[30px] text-[var(--green)]">
              {g.group}
            </h3>
            <ul className="text-base leading-6 max-md:space-y-1 md:text-[17px] md:leading-[27px]">
              {g.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
