"use client";

import { useEffect, useState } from "react";

/** The id of the section crossing the middle of the screen, or null between them. `ids` must be stable. */
export function useActiveSection(ids: readonly string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const id = e.target.id;
          setActive((now) => (e.isIntersecting ? id : now === id ? null : now));
        }
      },
      { rootMargin: "-45% 0px -55% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [ids, enabled]);

  return enabled ? active : null;
}
