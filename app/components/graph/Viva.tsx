import { precautions, viva } from "../../lib/content";
import CodeHeading from "./CodeHeading";

export default function Viva() {
  return (
    <section aria-label="Precautions and questions" className="sheet flex flex-wrap gap-x-20 gap-y-[60px]">
      <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-10 max-sm:basis-full">
        <CodeHeading id="precautions" subject="raise" call=" Precaution" />
        <ol className="flex list-decimal flex-col gap-5 pl-[26px] text-lg leading-7">
          {precautions.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </div>
      <div className="flex min-w-0 flex-[1.4_1_480px] flex-col gap-10 max-sm:basis-full">
        <CodeHeading id="viva" subject="viva" call=".voce()" />
        <dl className="flex flex-col gap-5">
          {viva.map(({ q, a }) => (
            <div key={q}>
              <dt className="text-[19px] font-semibold leading-[30px] text-[var(--fg)]">
                <span className="mono text-base font-medium text-[var(--green)]" aria-hidden="true">
                  &gt;&gt;&gt;
                </span>{" "}
                {q}
              </dt>
              <dd className="text-[17px] leading-[27px]">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
