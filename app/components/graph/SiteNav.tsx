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

/** The phone tab bar: five sections and the engine; each icon is a 20px line drawing. */
const TABS = [
  ["work", "Work", "M3 4h14v10H3zM7 17h6M10 14v3"],
  ["archive", "Archive", "M3 4h14v12H3zM8.5 7.5v5l4-2.5z"],
  ["timeline", "Timeline", "M3 3v14h14M6 6h4M9 10h5M12 14h4"],
  ["interests", "Interests", "M5 17V3M5 4h11l-2.5 3L16 10H5"],
  ["contact", "Contact", "M3 5h14v10H3zM3 5.5l7 5.5 7-5.5"],
] as const;

/** A piston and its rod. */
const PISTON = "M5 2.5h10v7H5zM5 5h10M10 9.5v4M10 13.5a2 2 0 1 0 .01 0";

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" className="flex-none">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Tablet and desktop: a paper bar of tabs that stays at the top. Phones: a tab bar at the bottom, within reach of a thumb. */
export default function SiteNav() {
  const path = usePathname();
  const home = path === "/";
  const engine = path === "/engine";
  const active = useActiveSection(IDS, home);
  const to = (id: string) => (home ? `#${id}` : `/#${id}`);

  return (
    <>
      <header className="site-nav">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="column">
          <nav aria-label="Main" className="nav-bar">
            {!home && (
              <TLink href="/" className="nav-tab" aria-label={`${person.name}, home`}>
                Home
              </TLink>
            )}
            {LINKS.map(([id, label]) => (
              <TLink
                key={id}
                href={to(id)}
                className="nav-tab max-md:!hidden"
                aria-current={active === id ? "true" : undefined}
              >
                {label}
              </TLink>
            ))}
            <TLink
              href="/engine"
              className="nav-tab nav-tab--engine max-md:!hidden"
              aria-current={engine ? "page" : undefined}
            >
              <Icon d={PISTON} />
              <span>
                V8<span className="max-[1023px]:sr-only"> engine</span>
              </span>
            </TLink>
          </nav>
        </div>
      </header>
      <nav aria-label="Sections" className="dock">
        {TABS.map(([id, label, icon]) => (
          <TLink key={id} href={to(id)} className="dock-tab" aria-current={active === id ? "true" : undefined}>
            <Icon d={icon} />
            {label}
          </TLink>
        ))}
        <TLink href="/engine" className="dock-tab dock-tab--engine" aria-current={engine ? "page" : undefined}>
          <Icon d={PISTON} />
          V8
        </TLink>
      </nav>
    </>
  );
}
