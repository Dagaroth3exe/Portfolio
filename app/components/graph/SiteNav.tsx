"use client";

import { usePathname } from "next/navigation";
import { person } from "../../lib/content";
import { TLink } from "../Transition";

const LINKS = [
  ["interests", "Interests"],
  ["work", "Work"],
  ["timeline", "Timeline"],
  ["apparatus", "Apparatus"],
  ["viva", "Viva"],
  ["contact", "Contact"],
];

export default function SiteNav() {
  const home = usePathname() === "/";
  return (
    <header className="column relative z-[2] pt-5">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <nav aria-label="Main" className="mono flex flex-wrap gap-x-7 text-[15px] font-medium text-white">
        {!home && (
          <TLink href="/" className="mat-link">
            {person.name}
          </TLink>
        )}
        {LINKS.map(([id, label]) => (
          <TLink key={id} href={home ? `#${id}` : `/#${id}`} className="mat-link">
            {label}
          </TLink>
        ))}
      </nav>
    </header>
  );
}
