# Notes: HTML and accessibility (seed v1.0.0)

## How many main elements may a page have?
- Source: MDN "main" element - https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/main (page 10 Sep 2026)
- Read 2026-12-02.
- FACT: "A document mustn't have more than one main element that doesn't have the hidden attribute specified." main is the main landmark: prefer it to role="main".
- UNKNOWN: header, nav and footer landmark pages were not read; the WHATWG spec was not read.

## How are form fields labelled?
- Source: MDN "label" - https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label ; "autocomplete" - https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete ; "required" - https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/required
- Read 2026-12-02.
- FACT: `label for="x"` must match the id of a field; MDN recommends the explicit for and id form. `required` blocks submission while empty.
- FACT: autocomplete tokens such as given-name and email help meet WCAG 1.3.5.

## What does WCAG 2.2 AA ask for contrast, targets and focus?
- Source: WCAG 2.2, W3C Recommendation 12 December 2024 - https://www.w3.org/TR/WCAG22/ (SC 1.4.3, 2.4.11, 2.5.8)
- Read 2026-12-02 (target size read twice).
- FACT: Contrast: 4.5:1 for normal text, 3:1 for large text (1.4.3).
- FACT: "The size of the target for pointer inputs is at least 24 by 24 CSS pixels", with exceptions for spacing, an equivalent control, inline links, browser controls and essential cases (2.5.8).
- FACT: A focused control must not be entirely hidden by the page's own content, for example a sticky banner (2.4.11).

## What viewport meta tag is recommended?
- Source: MDN "Viewport meta element" - https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Viewport_meta_element (page 23 Sep 2026)
- FACT: MDN recommends `content="width=device-width"`; initial-scale=1 is "usually unnecessary". Fix sideways overflow rather than relying on the zoom setting.
