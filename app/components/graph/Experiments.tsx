import Image from "next/image";
import { experiments, projects } from "../../lib/content";
import { TLink } from "../Transition";
import CodeHeading from "./CodeHeading";

/** The three public projects, as tilted prints that flatten on hover. */
export default function Experiments() {
  return (
    <section id="work" aria-labelledby="work-title" className="sheet flex flex-col gap-[50px]">
      <CodeHeading id="work-title" subject="experiments" call=".run()" />
      {projects.map((p, i) => {
        // Falls back to the case-study copy, so a new project shows up before its short version is written
        const brief = experiments[p.slug] ?? {
          subtitle: p.subtitle,
          before: p.was,
          after: p.became,
          tech: p.tech.join(", "),
        };
        const shot = p.screens?.[0];
        const flip = i % 2 === 1;
        return (
          <article key={p.slug} className="grid items-center gap-x-10 gap-y-7 md:grid-cols-2 lg:gap-x-20">
            {shot && (
              <div className={`min-w-0 pb-4 pr-3 [perspective:1400px] lg:pb-6 lg:pr-4 ${flip ? "md:order-last" : ""}`}>
                <TLink
                  href={`/work/${p.slug}`}
                  aria-label={`${p.title} case study`}
                  className={`print ${flip ? "print--flip" : ""}`}
                >
                  <Image
                    src={shot.src}
                    alt={shot.alt}
                    width={1440}
                    height={900}
                    sizes="(min-width: 1100px) 540px, 90vw"
                  />
                </TLink>
              </div>
            )}
            <div className="flex min-w-0 flex-col gap-4 lg:gap-5">
              <div>
                <h3 className="text-[30px] font-semibold leading-[38px] lg:text-[34px] lg:leading-[44px] tracking-[-0.02em] text-[var(--fg)]">
                  {p.title}
                </h3>
                <p className="text-[19px] leading-7 text-[var(--green)]">{brief.subtitle}</p>
              </div>
              <p className="text-[17px] leading-[27px]">
                <strong className="mono mr-2 text-[15px] font-medium text-[var(--accent-red)]">- before</strong>
                {brief.before}
              </p>
              <p className="text-[17px] leading-[27px]">
                <strong className="mono mr-2 text-[15px] font-medium text-[var(--green)]">+ after</strong>
                {brief.after}
              </p>
              <p className="mono text-sm font-medium text-[var(--green)]">{brief.tech}</p>
              <div className="run-keys">
                {p.live && (
                  <a href={p.live} target="_blank" rel="noopener noreferrer" className="key key--raised">
                    See it live
                  </a>
                )}
                <TLink href={`/work/${p.slug}`} className="key key--bare">
                  Case study
                </TLink>
                {p.github && (
                  <a href={p.github} target="_blank" rel="noopener noreferrer" className="key key--bare">
                    Source code
                  </a>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
