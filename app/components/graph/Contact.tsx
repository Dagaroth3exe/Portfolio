import Image from "next/image";
import { closing, person } from "../../lib/content";

/** Back on the bare mat, with the photo as the lab report's result. */
export default function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative z-[2] grid items-center gap-x-10 gap-y-12 pb-[70px] pt-16 text-white md:grid-cols-[1.5fr_1fr] lg:gap-x-20 lg:pt-20"
    >
      <div className="flex min-w-0 flex-col gap-6">
        <h2
          id="contact-title"
          className="text-balance text-[clamp(42px,6vw,80px)] font-semibold leading-[1.02] tracking-[-0.035em]"
        >
          {closing.title}
        </h2>
        <p className="max-w-[560px] text-[19px] leading-[30px]">{closing.text}</p>
        <div className="flex flex-wrap items-center gap-x-[30px] gap-y-[18px]">
          <a href={`mailto:${person.email}`} className="key key--raised max-md:w-full max-md:justify-center">
            {person.email}
          </a>
          {person.socials.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="mat-link mono font-medium !underline underline-offset-[5px]"
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
      <figure className="extrude-10 w-full max-w-[380px] rotate-2 justify-self-center rounded bg-[var(--bg)] px-3 pb-2 pt-3">
        <Image
          src={closing.photo.src}
          alt={closing.photo.alt}
          width={988}
          height={987}
          sizes="380px"
          className="aspect-square w-full object-cover"
        />
        <figcaption className="pt-1.5 text-center font-[family-name:var(--ff-hand)] text-2xl leading-9 text-[var(--accent-red)]">
          {closing.photo.caption}
        </figcaption>
      </figure>
    </section>
  );
}
