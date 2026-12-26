import { apparatus } from "../../lib/content";
import CodeHeading from "./CodeHeading";
import VoiceStrip from "./VoiceStrip";

export default function Apparatus() {
  return (
    <section id="apparatus" aria-labelledby="apparatus-title" className="sheet flex flex-col gap-[30px]">
      <CodeHeading id="apparatus-title" subject="import" call=" apparatus" />
      <VoiceStrip />
      <div className="flex flex-wrap gap-x-[30px] gap-y-10">
        {apparatus.map((g) => (
          <div key={g.group} className="min-w-0 flex-[1_1_200px]">
            <h3 className="mono mb-2.5 text-[17px] font-medium leading-[30px] text-[var(--green)]">{g.group}</h3>
            <ul className="text-[17px] leading-[27px]">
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
