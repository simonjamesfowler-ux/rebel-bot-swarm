# Notes: JavaScript (seed v1.0.0)

Shape of each note: question; source with section and URL; version or page date; date read; plain summary. Re-check a note older than 90 days, or when a new runtime or browser baseline changes it.

## Are module scripts deferred and strict?
- Source: MDN "script" element (type, defer) - https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script ; MDN "JavaScript modules" - https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules
- Page dates: 5 and 9 Nov 2026. Read 2026-12-02.
- FACT: "The defer attribute has no effect on module scripts - they defer by default." Modules run in strict mode and use import and export.

## Does fetch() reject on a 404?
- Source: MDN "Using Fetch", Checking response status - https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch (read twice, 2026-12-02)
- FACT: fetch() rejects on network errors only; "if the server responds with an error like 404, then fetch() fulfills with a Response". Check `response.ok` and throw before reading the body.

## When is innerHTML unsafe?
- Source: MDN Element.innerHTML, Security considerations - https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML (page 12 Oct 2026)
- FACT: innerHTML with user content is a common XSS route; blocking script elements does not stop other payloads. Use `textContent` for plain text. MDN's further guard is Trusted Types with the `require-trusted-types-for` CSP directive.

## What does a Content Security Policy do to inline scripts?
- Source: MDN Content Security Policy guide - https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP (page 22 Mar 2026)
- FACT: With `default-src` or `script-src` set, inline JavaScript is blocked unless the policy allows it with a nonce, a hash, or 'unsafe-inline' (avoid the last).
- LESSON: move inline handlers (onclick=) into a script file before a CSP goes on.

## How is a file syntax-checked, and how are tests run, in Node?
- Source: Node.js CLI docs, -c / --check - https://nodejs.org/api/cli.html ; Node.js test runner - https://nodejs.org/api/test.html
- Read 2026-12-02.
- FACT: `node --check file.js`: "Syntax check the script without executing." One file at a time.
- FACT: `node:test` is stable since v20.0.0: `import test from 'node:test'`, `import assert from 'node:assert'`; `node --test` finds files such as `*.test.js` and `test-*.js`; exit code 1 when any test fails.
- LESSON: inline script in an HTML page is not checked by the editor: extract it to a file and run `node --check` on it after every edit.

## Which Node.js versions are supported?
- Source: Node.js previous releases - https://nodejs.org/en/about/previous-releases ; release schedule file in the nodejs/Release repo - https://raw.githubusercontent.com/nodejs/Release/main/schedule.json
- Read 2026-12-02.
- FACT: v26 is LTS (active from 28 Oct 2026, end 30 Apr 2029); v24 is in maintenance (end 30 Apr 2028); v22 ends 30 Apr 2027; v20 and v25 are end of life. The "active" label is our reading of the schedule dates.

## How are interactive widgets made accessible?
- Source: MDN "WAI-ARIA basics" - https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Accessibility/WAI-ARIA_basics (page 7 Oct 2026)
- FACT: "use HTML semantics where possible and only use ARIA where there is no HTML equivalent." A div with role="button" still needs keyboard handling written by hand: use a real button.
- FACT: tabindex="0" puts an element in the tab order; tabindex="-1" allows focus from script only.
- UNKNOWN: the W3C ARIA Authoring Practices patterns were not read. Next round.
