---
name: review-checklist
description: "Use when reviewing another member's change before it ships. Review the diff, not a description."
---

# review-checklist

- Answer each line yes, no or not relevant, and send the answers back.
- Access: every new route has its sign-in and permission check, and data is held to the reader's scope.
- Every form that posts is covered by CSRF protection.
- A data change only adds. Anything that alters or removes data needs the user's yes first.
- A new module is in every deploy list; a missing import on the server takes the whole site down.
- The help text and search terms changed in the same edit as the page.
- A 'no' goes back with the line and the fix. The author makes the fix.

Shipped with Recruits v1.0.6 (2026-11-22).
