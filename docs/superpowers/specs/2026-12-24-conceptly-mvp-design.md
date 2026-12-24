# Conceptly MVP design

## Intent
A bilingual (English / Bengali) interview-learning site for 0–4 year engineers in Bangladesh.
The first version proved the features with ten demo questions. They were replaced on 2026-12-25 by the original bank of 300 questions, with full answers for the 50 in data structures and algorithms.

## Non-goals
Accounts, admin, payments, analytics, code editor or code execution (see CLAUDE.md section 13).

## Approaches considered
| Decision | Options | Choice |
| --- | --- | --- |
| Language | Client toggle / cookie / URL prefix | URL prefix. Static pages, correct `lang` attribute, one language per page load. |
| Content source | Hard-coded pages / DB only / repository | Repository interface with bundled and MongoDB implementations, chosen by `MONGODB_URI`. |
| Diagrams | One component per diagram / data-driven only / mixed | Mixed. Traces, flows and charts are data stored with the answer. Simulations are React components referenced by id. |
| Questions and answers | One document / two collections | Two. The original wording cannot be changed by editing an answer, and a question can exist before its answer. |
| Slugs | Titles / numbers | Numbers, such as `dsa-07`. The source has no titles, and inventing them would alter it. |
| Rive | Use / skip | Skipped. It needs authored `.riv` files and a looser CSP for WebAssembly, and SVG covers the current analogies. |
| Hidden solution | Hidden with CSS / fetched after the wait | Fetched. The code is not in the page or in the question API response. |

## Architecture
`domain` (schemas, types) → `server/repositories` (data access) → `server/queries` (cached reads) → `app` (pages, API) → `components`.
Every document is validated by the same Zod schema whether it comes from a file or from MongoDB.

## Direction
- Product: explains interview concepts by letting the reader operate them.
- Character: patient, hands-on, exact.
- World: a study notebook next to a whiteboard.
- Moment: a working diagram. The landing hero is a real, usable binary search.

## Known trade-offs
- The countdown is a learning aid, not access control. The solution endpoint is public.
- Pages are static, so the CSP allows inline scripts (nonces require per-request rendering).
