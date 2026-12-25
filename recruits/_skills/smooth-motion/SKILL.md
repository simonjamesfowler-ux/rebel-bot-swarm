---
name: smooth-motion
description: "Make a web page scroll and move smoothly: what makes a page jitter and the cure for each cause, a bar that appears on scroll, panels, filters, map layers, times and easing, reduced motion, and how to prove it from the frames. Use before writing a scroll handler, a sticky bar, a transition or an animation, or when a page jitters, jumps or flickers."
---

# smooth-motion

THE RULE: while somebody scrolls, nothing changes the size or the place of the box being scrolled, or of anything in its flow. The page moves by the scroll step and no more.
Older readers and older laptops come before flourish. If in doubt, do not animate: a change that is instant and stays in its place is smooth.
Page sizes and breakpoints are in `cross-platform-layout`. This skill is about movement.

## 1. Why a page jitters, and the cure
Name the cause before you change code. "It feels better now" is not a finding.

| Cause | What you see | Cure |
|---|---|---|
| A bar appears in the flow ABOVE the scrolling box | The box drops and loses height in one frame, against the reader's scroll | Float the bar over the box (section 3) |
| Showing the bar moves the line that decides if it shows | It flickers on and off at one point | Two lines, one to show and one to hide, 24px apart. Neither moves when the bar shows |
| A pinned heading changes height | Everything below it jumps | The heading keeps its height. The small print goes in its own block under it and scrolls away behind it |
| `height`, `max-height`, `top`, `margin` or `padding` is animated | Stutter: the browser lays out the page again on every frame | Animate `transform` and `opacity` only. A slow push down is still a push down |
| Pictures, tiles or data arrive late with no space kept | The page grows above the reader | `width` and `height` or `aspect-ratio` on pictures; `min-height` on a box that fills later |
| A scroll handler measures and then writes, on every event | Late frames on an old laptop | `IntersectionObserver`. If you must use a handler: read first, write after, and write only when the answer changes |
| `transition: all` | Things slide that nobody meant to move | Name each property |
| A scrollbar comes and goes inside a panel | The words shift sideways | `scrollbar-gutter: stable` on that PANEL, not on the whole page |

- `position: sticky` keeps its place in the flow, so pinning moves nothing. It needs a `top`. It sticks to the nearest ancestor whose `overflow` is `auto`, `scroll` or `hidden`, even one that never scrolls: that is why a sticky heading sometimes does not stick.
- A `transform` or `filter` on a parent makes a `position: fixed` child stick to that parent, not the window.
- Browsers try to hold the page still when content above changes (`overflow-anchor`). It is new in some browsers (all of them only since September 2026), and it cannot help when the box itself moves. Never rely on it.

## 2. What they want, how to do it, what never to do

| They want | Do | Never |
|---|---|---|
| A bar that appears on scroll | Always in the page, floated in a holder of no height. Fade it and slide it 8px (section 3) | Take `hidden` off a bar in the flow; animate `max-height` |
| A heading that shrinks or sheds its small print | Pin the title only. Put the small print in a block straight after it, so it scrolls away behind the title | Change the font size, padding or height of a pinned heading on scroll |
| A panel opening or closing | Side panel or pop-out: it lies over the page, `translateX` plus `opacity`. A section that opens in the page: open it at once and fade its contents in | Animate its width or height; slide the page beside it; resize the map on every frame (do it once, at the end) |
| A list that filters | Change all rows in one go, no movement. Put the count in a line whose space is always there. Keep the reader's place | Slide or fade each row; let the page collapse and grow again |
| A number that changes | Change it at once. `font-variant-numeric: tabular-nums`, and a `min-width` in `ch` for the longest value | Count up to it; let its box change width |
| A map layer on or off | Put the layer in its own pane and fade the PANE. Draw it once, before the fade. Keep the key's space, or float the key | Fade hundreds of dots one by one; let the key push the map |

A change the reader asked for, in the place they pressed, may move what is below it. A change they did not ask for may not move anything.

## 3. The floating bar (tested in Chromium, 23 Dec 2026)
A test page, real wheel steps of 100 and 9: the bar in the flow made the page jump 42px (the bar's height) each way. This version: 0px, no layout shift, one change each way, none with a hand resting at the line.

```html
<div id="pane">  <!-- the box that scrolls -->
  <div class="bar-hold"><div class="bar" id="bar">Key figures</div></div>
  <div class="tiles">...</div>
  <div class="bar-mark" id="mark" aria-hidden="true"></div>  <!-- the bar shows once this has gone up -->
  ...
</div>
```
```css
.bar-hold { position: sticky; top: 0; height: 0; z-index: 2; }        /* takes no room */
.bar { opacity: 0; visibility: hidden; transform: translateY(-8px);
       transition: opacity .15s ease-in, transform .15s ease-in, visibility 0s .15s; }
.bar.is-on { opacity: 1; visibility: visible; transform: none;
             transition: opacity .2s ease-out, transform .2s ease-out, visibility 0s; }
.bar-mark { height: 24px; margin-bottom: -24px; visibility: hidden; } /* 24px between show and hide */
@media (prefers-reduced-motion: reduce) { .bar, .bar.is-on { transition: none; transform: none; } }
```
```js
new IntersectionObserver(function (es) {
    var r = es[es.length - 1].intersectionRatio;
    if (r >= 1) { bar.classList.remove("is-on"); }        /* all of the mark is back */
    else if (r === 0) { bar.classList.add("is-on"); }     /* all of it has gone up */
}, { root: pane, rootMargin: "0px 0px 100000px 0px", threshold: [0, 1] }).observe(mark);
```
- The big `rootMargin` counts a mark BELOW the box as "back", so a jump to the top cannot leave the bar on.
- Where the page itself scrolls (a phone), use `root: null`, and set both `top` and the margin's top to the height of the banner.
- `visibility: hidden` also keeps a hidden bar's buttons out of the Tab order. Set `scroll-padding-top` to the bar's height, so a control reached by Tab is not under the bar.
- A sticky title below the bar moves down with `transform`, by the bar's height, in the same time.

## 4. Starting values
Match what the site's stylesheet does already. Where it has no rule, start here. A new look is the user's decision.

| What | Time | Easing |
|---|---|---|
| Colour, border, hover, press | 0.15s | `ease` |
| Something arriving: bar, panel, pop-out, layer | 0.2s | `ease-out` |
| The same thing leaving | 0.15s | `ease-in` |
| Longest allowed | 0.25s | |

- Slide 8px at most. A side panel may slide its own width.
- No movement at all: text being read, figures, table rows, filters, anything pressed many times an hour, and anything that starts by itself.
- Every movement has its `prefers-reduced-motion: reduce` version in the same edit: no slide, there or not there. Windows 11: Settings, Accessibility, Visual effects, Animation effects.
- A movement can be interrupted: pressing again turns it round at once. CSS transitions do this by themselves; keyframes do not.
- `will-change` comes last, on one element, after a measured fault. It cures neither a wrong property nor a busy page.

## 5. Prove it from the frames
Never from the CSS, and never from "smooth on my PC".
1. Start Chromium with `--enable-smooth-scrolling`. Turn a REAL wheel (`page.mouse.wheel`), never `scrollTop = n`: mouse steps of 100, touchpad steps of 9, down past the change and back up.
2. On every frame (`requestAnimationFrame`) log `scrollTop`, the box's top and height, the top of the first row of content, and whether the bar shows. Watch `layout-shift` and `longtask` with a `PerformanceObserver`.
3. Do it at 1440 and 1280, at 390 with touch, and with `reduced_motion="reduce"`.

Pass marks:
- The box keeps its top and its height: 0px.
- On each frame the content moves by the scroll step, within 1px, and never the wrong way.
- Layout shift while scrolling: 0. (Chrome counts it even straight after a wheel turn.)
- One change of the bar going down, one coming up, none with a few pixels to and fro at the line.
- No long task (over 50ms) while scrolling.
- With reduced motion, every transition time is 0.
- The page as it was before the fix FAILS the same check. If it passes, the check is wrong.

Keep one such script in the project and reuse it. Layout shift does not count a `transform`, so look at the frames as well. A fast PC hides late frames: say so, and try an old laptop when it matters.

## 6. A library? Almost never
Everything above is CSS and a few lines of script. A motion library costs: a file every visitor downloads; a copy to host and keep patched; work on the main thread, which is what an old laptop is short of. Smooth-scroll libraries take over the reader's wheel: never. Worth a question to the user only for a drag with real weight, or a drawn animation CSS cannot do.
CSS scroll-driven animation (`animation-timeline`) is not a library, and it runs off the main thread. It is new (Chrome 115, Safari 26, Firefox only lately), so use it only for a touch the page can lose, inside `@supports (animation-timeline: scroll())`.

## Sources (read 23 Dec 2026; ideas in our own words)
- web.dev: https://web.dev/articles/animations-guide and https://web.dev/articles/optimize-cls
- Chrome: https://developer.chrome.com/docs/css-ui/scroll-driven-animations
- MDN: `position`, `overflow-anchor`, `scrollbar-gutter`, `prefers-reduced-motion` (all under /docs/Web/CSS/Reference/) and /docs/Web/API/Intersection_Observer_API
- GitHub, read only: emilkowalski/skills, `animation-performance` and `fix-layout-shift` (MIT): the best; name the cause, prove before and after. vercel-labs/web-interface-guidelines, `command.md` (MIT): a good short checklist. anthropics/skills, `frontend-design` (Apache 2.0): good on restraint, nothing on scrolling.

Shipped with Recruits v1.0.8 (2026-11-30).
