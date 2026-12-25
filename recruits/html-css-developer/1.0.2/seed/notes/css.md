# Notes: CSS (seed v1.0.0)

Every note gives the Baseline status shown on MDN on the date read. Measure the rendered page at 390, 768 and 1280 px wide; never judge layout by reading the CSS.

## Container queries
- Source: MDN "@container" - https://developer.mozilla.org/en-US/docs/Web/CSS/@container ; "Container queries" guide - https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_containment/Container_queries
- Baseline widely available since February 2023. Read 2026-12-02.
- FACT: Set `container-type: inline-size` (or size, normal) on the parent, then style children with `@container (width > 700px) { ... }`. Containers can be named.

## clamp() and the new viewport units
- Source: MDN "clamp()" - https://developer.mozilla.org/en-US/docs/Web/CSS/clamp ; MDN "length" - https://developer.mozilla.org/en-US/docs/Web/CSS/length
- clamp() Baseline widely available since July 2020. Read 2026-12-02.
- FACT: `clamp(MIN, VAL, MAX)` is max(MIN, min(VAL, MAX)), for example `font-size: clamp(1.8rem, 2.5vw, 2.8rem)`.
- FACT: svh is the small viewport (browser bars shown), lvh the large one, dvh changes as the bars move; "vh is equivalent to lvh".
- UNKNOWN: a separate Baseline status for dvh, svh and lvh.

## Cascade layers
- Source: MDN "@layer" - https://developer.mozilla.org/en-US/docs/Web/CSS/@layer (Baseline widely available since March 2022)
- Read 2026-12-02.
- FACT: The first declared layer has the lowest priority, the last the highest; specificity does not count across layers.
- FACT: "Styles that are not defined in a layer always override styles declared in named and anonymous layers." For !important the order reverses.

## Specificity
- Source: MDN "Specificity" - https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascade/Specificity (page 22 Sep 2026)
- FACT: id 1-0-0; class, attribute or pseudo-class 0-1-0; type or pseudo-element 0-0-1. `:where()` is always 0-0-0; `:is()`, `:has()` and `:not()` take their most specific argument.

## Print
- Source: MDN "@page" - https://developer.mozilla.org/en-US/docs/Web/CSS/@page (Baseline 2024) ; "break-inside" - https://developer.mozilla.org/en-US/docs/Web/CSS/break-inside
- Read 2026-12-02.
- FACT: `@page` sets page size and margins. `break-inside: avoid` keeps a box (a figure, a table row group, a card) on one page.
- LESSON: print a real PDF and look at every page break: a print rule that reads well can still split a block.

## Cache-busting
- Source: MDN "HTTP caching" - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching (page 14 Aug 2026)
- FACT: Put a version in the file's URL (a file name or `?v=` value) and serve it with a long max-age and `immutable`; change the URL when the file changes.
- LESSON: a stylesheet change with no new version number leaves phones on the old copy.
