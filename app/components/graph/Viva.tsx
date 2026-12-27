import { precautions, viva } from "../../lib/content";
import CodeHeading from "./CodeHeading";

export default function Viva() {
  return (
    <section
      id="questions"
      aria-label="Precautions and questions"
      className="sheet grid gap-x-20 gap-y-[60px] lg:grid-cols-[1fr_1.35fr]"
    >
      <div className="flex min-w-0 flex-col gap-6 lg:gap-10">
        <CodeHeading id="precautions" subject="raise" call=" Precaution" />
        <ol className="grid list-decimal gap-x-12 gap-y-5 pl-[26px] text-lg leading-7 md:grid-cols-2 lg:grid-cols-1">
          {precautions.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ol>
      </div>
      <div className="flex min-w-0 flex-col gap-6 lg:gap-10">
        <CodeHeading id="viva" subject="viva" call=".voce()" />
        <dl className="grid gap-x-12 gap-y-5 md:grid-cols-2 lg:grid-cols-1">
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
