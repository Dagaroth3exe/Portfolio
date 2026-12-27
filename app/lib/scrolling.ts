let last = -1000;
if (typeof window !== "undefined") {
  window.addEventListener("scroll", () => (last = performance.now()), { passive: true });
}

/** True while the page is moving, so expensive drawings can hold still and leave the frame to the scroll. */
export const isScrolling = () => performance.now() - last < 140;
