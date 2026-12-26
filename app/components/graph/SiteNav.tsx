"use client";

import { usePathname } from "next/navigation";
import { person } from "../../lib/content";
import { useActiveSection } from "../../lib/use-active-section";
import { TLink } from "../Transition";

const LINKS = [
  ["work", "Work"],
  ["archive", "Archive"],
  ["timeline", "Timeline"],
  ["apparatus", "Apparatus"],
  ["questions", "Viva"],
  ["interests", "Interests"],
  ["contact", "Contact"],
] as const;
const IDS = LINKS.map(([id]) => id);

/** The phone tab bar has room for five; each icon is a 20px line drawing. */
const TABS = [
  ["work", "Work", "M3 4h14v10H3zM7 17h6M10 14v3"],
  ["archive", "Archive", "M3 4h14v12H3zM8.5 7.5v5l4-2.5z"],
  ["timeline", "Timeline", "M3 3v14h14M6 6h4M9 10h5M12 14h4"],
  ["interests", "Interests", "M5 17V3M5 4h11l-2.5 3L16 10H5"],
  ["contact", "Contact", "M3 5h14v10H3zM3 5.5l7 5.5 7-5.5"],
] as const;

/** Tablet and desktop: links along the top. Phones: a tab bar at the bottom, within reach of a thumb. */
export default function SiteNav() {
  const home = usePathname() === "/";
  const active = useActiveSection(IDS, home);
  const to = (id: string) => (home ? `#${id}` : `/#${id}`);

  return (
    <>
      <header className="site-nav">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <nav aria-label="Main" className="column mono flex flex-wrap gap-x-7 text-[15px] font-medium text-white">
          {!home && (
            <TLink href="/" className="mat-link">
              {person.name}
            </TLink>
          )}
          {LINKS.map(([id, label]) => (
            <TLink
              key={id}
              href={to(id)}
              className="mat-link max-md:!hidden"
              aria-current={active === id ? "true" : undefined}
            >
              {label}
            </TLink>
          ))}
        </nav>
      </header>
      <nav aria-label="Sections" className="dock">
        {TABS.map(([id, label, icon]) => (
          <TLink key={id} href={to(id)} className="dock-tab" aria-current={active === id ? "true" : undefined}>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              <path
                d={icon}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {label}
          </TLink>
        ))}
      </nav>
    </>
  );
}
