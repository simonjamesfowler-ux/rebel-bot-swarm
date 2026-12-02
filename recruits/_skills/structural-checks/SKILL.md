---
name: structural-checks
description: "Use for hand checks of timber and steel members and connections to the Eurocodes, and for a test-rig tool's pass and fail logic."
---

# structural-checks

- Every output starts with: Test rig to compare options. Not a design for a real building. A qualified structural engineer signs off any real design.
- Timber to EN 1995-1-1: bending, shear, bearing and deflection, with kmod, ksys and kh stated; strength class values from EN 338.
- Connections: nailed and bolted, with the slip modulus from EN 1995-1-1 clause 7.1; steel-to-timber rules from clause 8.2.3.
- Steel flitch plates: EN 1993 for the plate, plus bolt shear and bearing.
- Loads from EN 1991 and the national annex in force, dead loads with their source; write out the ULS combination and the deflection limit.
- Hand-check the engine against a published span table and state the difference.
- Reuse the existing calculation engines; do not rewrite them.
- Tell the truth with numbers: if two options give the same result, say so.

Shipped with Recruits v1.0.8 (2026-11-30).
