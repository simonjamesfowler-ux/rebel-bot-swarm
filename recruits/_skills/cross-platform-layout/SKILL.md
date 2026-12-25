---
name: cross-platform-layout
description: "Make a web page fit phones, tablets, laptops and big monitors: width classes, breakpoints from the content, fluid type with clamp(), container queries, touch and mouse targets, dvh and safe areas, density, and how to test it. Use for any responsive, tablet, scaling or density job, or when a page is too big, too small, cramped or stretched."
---

# cross-platform-layout

How one page adapts to every screen. The basics of a good page are in `frontend-ux`.

## 1. Decide by space and input, never by device
- Never sniff the device or the user agent. FACT: Safari on iPad sends the same user agent as Safari on macOS (WebKit, Safari 13). An "is it an iPad?" test fails.
- Use width classes as a start, then move each breakpoint to where the content breaks (web.dev: "choose your breakpoints based on your content rather than popular device sizes").
- Starting classes (Material 3 window size classes; width in CSS px):

| Class | Width | Typical screen | Layout |
|---|---|---|---|
| compact | < 600 | phone, iPad Split View third | one column, rails become drawers |
| medium | 600 to 839 | iPad portrait, half Split View | one column, wider cards, 2-up grids |
| expanded | 840 to 1199 | iPad landscape, small laptop at 150% | main + one rail |
| large | 1200 to 1599 | laptop, 1366 or 1536 wide | main + rail, or 2 rails |
| extra-large | 1600 and over | monitor | 2 rails, capped main width |

- WARNING: a 1920 x 1080 Windows laptop at 150% display scaling gives 1280 CSS px; at 125% it gives 1536. Our arithmetic. So "laptop" often means 1280 to 1536 wide and about 650 to 760 tall after the browser bars.

```css
/* mobile first: base styles are compact, then add */
@media (min-width: 600px)  { /* medium */ }
@media (min-width: 840px)  { /* expanded: rail appears */ }
@media (min-width: 1200px) { /* large */ }
@media (min-width: 1600px) { /* extra-large: second rail, never wider text */ }
```

## 2. Type and spacing: rem, clamp(), no bare vw
- Leave the root size to the user: do not set `html { font-size: 62.5% }` or a px root. Size text in `rem`, so browser text size and zoom work (WCAG 1.4.4: 200% without loss).
- Use `em` only for things that should follow their own parent (an icon beside text). Nested `em` sizes multiply down.
- Use `px` for hairlines and borders only.
- WARNING: never `font-size: 2vw` alone. web.dev: vw "on their own for font-size is always hostile to the user"; zoom does not change it. It balloons on a monitor and shrinks on a tablet. Mix it with rem inside `clamp()`:

```css
:root {
  --step-0: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);   /* body: 16 to 18px */
  --step-1: clamp(1.2rem, 1.1rem + 0.5vw, 1.5rem);      /* h3 */
  --step-2: clamp(1.44rem, 1.2rem + 1vw, 2rem);         /* h2 */
  --space:  clamp(0.75rem, 0.5rem + 1vw, 1.5rem);       /* gaps, padding */
}
body { font-size: var(--step-0); }
```
- Keep the max of each clamp() small. A page title can grow; body text grows 2px at most.

## 3. Use big screens with more columns, not wider lines
- Cap reading text near 66 characters: `max-width: 66ch`. WCAG 1.4.8 (AAA) says no more than 80. GOV.UK caps the page at 1020px.
- On a monitor, add a rail or a second column. Do not stretch one column, and do not scale everything up.

```css
.page { display: grid; gap: var(--space);
        grid-template-columns: minmax(0, 1fr); max-width: 1600px; margin-inline: auto; }
@media (min-width: 840px)  { .page { grid-template-columns: 16rem minmax(0, 1fr); } }
@media (min-width: 1600px) { .page { grid-template-columns: 16rem minmax(0, 1fr) 20rem; } }
.prose { max-width: 66ch; }
/* cards: as many as fit, each at least 18rem */
.cards { display: grid; gap: var(--space);
         grid-template-columns: repeat(auto-fit, minmax(min(18rem, 100%), 1fr)); }
```
- `minmax(0, 1fr)` stops a wide table or long word from pushing the page sideways.

## 4. Components in rails and panes: container queries
- A card in a 300px rail and the same card in a 900px main pane need different layouts at the same screen width. Query the box, not the screen.

```css
.pane { container-type: inline-size; }
.stat { display: block; }
@container (min-width: 32rem) { .stat { display: flex; gap: 1rem; } }
.stat h3 { font-size: clamp(1rem, 4cqi, 1.5rem); }   /* cqi = 1% of the box width */
```

## 5. Size targets for the input, not the width
- WARNING: a 40 to 48px minimum height on every button, applied to everyone, makes a laptop page look "too big". Put the touch floor behind `pointer: coarse`.
- WCAG 2.2 SC 2.5.8 (AA): targets at least 24 x 24 CSS px, or spaced so a 24px circle fits. That is the floor for mouse users.
- WCAG 2.5.5 (AAA): 44 x 44. Use it as the floor for touch. Apple's guide is said to be 44 pt too (UNKNOWN: not read at the source).
- `pointer: coarse` = finger on a touch screen; `fine` = mouse or trackpad (MDN). An iPad with a trackpad still reports its primary input; use `any-pointer: coarse` when ANY touch input must get big targets.

```css
.btn { min-height: 2rem; padding: 0.25rem 0.75rem; }          /* mouse: 32px */
@media (pointer: coarse) { .btn { min-height: 44px; } }         /* touch */
@media (hover: hover) { .row:hover { background: var(--tint); } }
@media (hover: none)  { .row-actions { opacity: 1; } }         /* no hover-only controls */
```

## 6. iPad and phone Safari
- `100vh` is the LARGE viewport (MDN: `vh` = `lvh`), so a full-height panel hides under the Safari bar. Use `100dvh` (follows the bar), or `100svh` (never hidden). Keep `100vh` first as a fallback.
- Notches and the home bar: add `viewport-fit=cover` to the viewport meta, then pad with `env(safe-area-inset-*)`.
- Never `user-scalable=no` (MDN: it stops people with low vision zooming).
- Split View and Stage Manager give any width from about 320px up. Every class in section 1 must work on an iPad.

```css
.full  { height: 100vh; height: 100dvh; }
.footer { padding-bottom: max(1rem, env(safe-area-inset-bottom)); }
```

## 7. Density: compact and comfortable
- Dashboards suit a compact default on mouse screens and comfortable on touch. Let the user choose, and remember the choice.
- Drive density with one variable. Do not use CSS `zoom` or `transform: scale` on the page: they break `vh` sums, sticky parts and pointer maths.

```css
:root { --density: 1; }                      /* comfortable */
:root[data-density="compact"] { --density: 0.75; }
.cell { padding: calc(0.5rem * var(--density)) calc(0.75rem * var(--density)); }
```

## 8. Dashboards
- One hierarchy: page title, then 3 to 5 key figures, then detail. Three type sizes are enough on one screen.
- Above the fold on a 1366 x 768 laptop is about 1366 x 650 CSS px (our estimate after the browser bars). The key figures and the main action must fit there.
- White space groups things; it is not padding added everywhere. Same gap inside a group, a bigger gap between groups.
- Tables on small screens: keep the table, wrap it in `overflow-x: auto` with the first column sticky; or turn each row into a card below 600px. WCAG 1.4.10 lets data tables scroll in two directions.

## 9. Test before you call it done
- Widths: 360, 390, 768 (iPad portrait), 1024 (iPad landscape), 1280, 1366 x 768, 1536 x 864, 1920 x 1080, 2560 x 1440. Plus 320 (Split View, and WCAG 1.4.10 reflow).
- Zoom: 200% at 1280 (WCAG 1.4.4), and 400% at 1280 = 320 CSS px (1.4.10). No sideways page scroll, nothing cut off.
- Measure with Playwright, never by reading the CSS: `document.documentElement.scrollWidth > innerWidth`, each target's box size, text under 12px. Emulate touch with `hasTouch: true` and `isMobile: true`, so `pointer: coarse` applies.
- A real iPad at least once per big change: Safari bar showing and hidden, Split View, a trackpad if you have one.
- Keep the measuring as a script in the project and run it after every layout change.

## Sources (read 27 Nov 2026)
- WCAG 2.2 Target Size (Minimum) 2.5.8: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
- WCAG 2.2 Target Size (Enhanced) 2.5.5: https://www.w3.org/WAI/WCAG22/Understanding/target-size-enhanced.html
- WCAG 2.2 Reflow 1.4.10: https://www.w3.org/WAI/WCAG22/Understanding/reflow.html
- WCAG 2.2 Resize Text 1.4.4: https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html
- WCAG 2.2 Visual Presentation 1.4.8: https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html
- Window size classes (Material 3 breakpoints): https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes
- MDN lengths (vh, svh, dvh, cqi): https://developer.mozilla.org/en-US/docs/Web/CSS/length
- MDN pointer and hover: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer and https://developer.mozilla.org/en-US/docs/Web/CSS/@media/hover
- MDN container queries: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries
- MDN env() and viewport meta: https://developer.mozilla.org/en-US/docs/Web/CSS/env and https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/meta/name/viewport
- web.dev fluid type: https://web.dev/articles/baseline-in-action-fluid-type and https://web.dev/learn/design/typography
- web.dev media queries: https://web.dev/learn/design/media-queries
- GOV.UK layout and type scale: https://design-system.service.gov.uk/styles/layout/ and https://design-system.service.gov.uk/styles/type-scale/
- WebKit, Safari 13 on iPad: https://webkit.org/blog/9674/new-webkit-features-in-safari-13/
- UNKNOWN: Apple HIG 44 x 44 pt (https://developer.apple.com/design/human-interface-guidelines/accessibility) not read; check it in a browser.

Shipped with Recruits v1.0.8 (2026-11-30).
