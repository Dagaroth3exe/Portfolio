# Rishabh Parashar: Portfolio

A portfolio drawn on graph paper: a green cutting mat with white grid lines, off-white sheets
on top, and hand-drawn animated figures. Next.js 16 (App Router), React 19, Canvas 2D, GSAP and Lenis.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Structure

```
app/
  lib/
    content.ts        ← ALL copy and data. Home-page copy is at the bottom of the file
    sketch/           ← the drawings: core.ts (wobbly pen + tiny 3D), then one file per figure
    use-reveals.ts    ← scroll motion on case studies (data-split / data-reveal / …)
  components/
    graph/            ← the home page: Mat, SiteNav, one component per section, SketchCanvas
    ui/               ← pieces used by the case studies
    Transition.tsx    ← slanted route-transition sweeps + <TLink>
  work/[slug]/        ← statically generated case-study pages
```

`components/v2`, `components/sections`, `components/three` and a few files beside them belong to the
previous design and are no longer imported.

### How a figure works

A figure is a factory returning `{ draw(pen, frame) }` (see `Figure` in `lib/sketch/core.ts`).
`<SketchCanvas make={createLoss} />` runs it: only while on screen, at up to 2x resolution, and as a
single still frame when the visitor prefers reduced motion.

- **Interests:** edit `interests` in `content.ts`. The lap gets one turn per entry; `figure` picks the
  drawing from `FIGURES` in `lib/sketch/lap.ts`.
- **The V8:** `lib/v8/` is a small WebGL engine model (`parts.ts` holds the geometry and timing, `render.ts` inks it).
  It drives the "Cars & engines" card, the intro and the interactive page at `/engine`
  (`components/graph/EngineLab.tsx`; its words are `engineLab` in `content.ts`). Its sound is `public/audio/mustang-gt500.flac`: real CC0 recordings, credited in
  `lib/v8/sound.ts`, which holds the timings of each piece.
- **The intro:** `components/graph/Intro.tsx` plays `lib/v8/film.ts` over the home page once per browser session. To see
  it again, run `sessionStorage.removeItem("v8")` in the console and reload.
- **Archive:** edit `archive` in `content.ts`; the hover animations are in `lib/sketch/archive.ts`.
- **The name:** uses the letters in `GLYPHS` in `lib/sketch/name.ts`. Add a glyph to use a new letter.

### Adding a project

Add an entry to `projects` in `content.ts` for the case study at `/work/<slug>`, and its short
version to `experiments` (same slug) for the home page.

### Accessibility and performance

- `prefers-reduced-motion`: no smooth scroll, no autoplay, and every figure is a still frame.
- Figures stop drawing off-screen; archive previews run only while they are open.
- The carousel can be paused, archive previews open on hover, keyboard focus or tap, and every canvas
  has a text description.
- Skip link, focus styles, ARIA on interactive pieces.

See `CONTENT_NOTES.md` for content that still needs input.
