import type { CSSProperties } from "react";

/*
 * The design language is monochrome: every project accent resolves to the page's green.
 * (Accent values stay in content.ts in case colour ever returns.)
 * Callers still pass the project, so the signatures accept (and ignore) it.
 */
export function accentBg(...args: unknown[]): string {
  void args;
  return "var(--green)";
}
export function accentText(...args: unknown[]): CSSProperties {
  void args;
  return { color: "var(--green)" };
}
