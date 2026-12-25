# Conceptly

**From Confusion to Clarity.** A bilingual (English and Bengali) site where junior to mid-level engineers learn the ideas behind software engineering interview questions.

## Run it

Requires Node.js 22.24 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without a database, the site uses the content files in `src/content`.

## Content

The bank holds 300 questions, 50 in each of six categories. Their wording comes from `Software_Engineering_Technical_Interview_Preparation.pdf` and is never edited. All 50 questions about data structures and algorithms and all 50 about object-oriented programming have full answers in English and Bengali. The other 200 show the question only.

## Connect MongoDB

```bash
cp .env.example .env
```

Set `MONGODB_URI` in `.env`, then fill the database:

```bash
npm run db:import
```

The import can run any number of times. It matches documents by slug, restores the original wording of every question, adds missing answers, and leaves stored answers alone. To overwrite stored answers with the versions in this repository, run `npm run db:import -- --replace-answers`.

- An empty database is also filled by itself on the first connection.
- `questions` holds the original questions and `answers` holds the written answers. They share a `slug`, such as `dsa-07`.
- Set `MONGODB_URI` in the build environment as well as at runtime, because pages are generated during the build.
- Pages are cached. After changing content in the database, rebuild, or wait for the cache to refresh.
- If a `mongodb+srv://` address times out on your network, use the standard `mongodb://host1,host2,host3/...` form from Atlas.
- The Cloudinary variables are reserved for images. Nothing uses them yet, because every diagram is drawn by a component.

## Logo

The header and footer use `public/logo.png` on the light theme and `public/logo-dark.png` on the dark one. Sizes are set in `src/config/brand.ts`. The browser tab icon is `src/app/favicon.ico`.

## Write an answer

Read [docs/writing-answers.md](docs/writing-answers.md). It covers research, structure, both languages, visuals and C++ solutions.

Answers are data. A visual block names a React component and gives it plain values, so no markup or script is ever stored:

| Component | Draws | Built with |
| --- | --- | --- |
| `trace` | Algorithms step by step: arrays, stacks, queues, maps, lists, trees, grids, intervals | React, SVG, D3 layouts, Motion |
| `trace` with a `graph` panel | Graph traversal | Cytoscape.js |
| `trace` with a `classes` or `objects` panel | UML class diagrams, and objects in memory with their references | React, SVG, Motion |
| `flow` | Processes and system flows | React Flow |
| `growth-chart` | Big O growth and time budgets | D3 scales |
| `simulation` | Hand-built interactive components | React |

## Where things live

| Folder | Purpose |
| --- | --- |
| `src/app/[lang]` | Pages, one URL per language |
| `src/app/api/v1` | Read-only JSON API |
| `src/components` | Layout, question and visual components |
| `src/content/bank` | The 300 original questions |
| `src/content/answers` | Written answers |
| `src/domain` | Types and validation rules shared by everything |
| `src/i18n` | Interface text in both languages |
| `src/server` | Environment, database, repositories and queries (never sent to the browser) |

## API

| Endpoint | Returns |
| --- | --- |
| `GET /api/v1/categories` | Categories with question and answer counts |
| `GET /api/v1/questions?category=dsa` | Question summaries |
| `GET /api/v1/questions/{slug}` | One question with its answer, or `answer: null`. Never the solution |
| `GET /api/v1/questions/{slug}/solution` | The C++ solution |

All of them accept `lang=en` or `lang=bn`. The ten-minute wait is a study aid in the interface, not access control, so the solution endpoint is public.

## Checks

```bash
npm run lint
npm run typecheck
npm test
npm run build && npm run test:e2e
```

The browser tests use an installed copy of Google Chrome.
