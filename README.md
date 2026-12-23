# Conceptly

**From Confusion to Clarity.** A bilingual (English and Bengali) site where junior to mid-level engineers learn the ideas behind software engineering interview questions.

## Run it

Requires Node.js 22.24 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. No database or environment file is needed: without one, the site uses the questions bundled in `src/content`.

## Connect MongoDB

```bash
cp .env.example .env.local
```

Set `MONGODB_URI` in `.env.local` and restart. On the first connection the app creates its indexes and, if the `questions` collection is empty, fills it with the bundled questions.

- Set `MONGODB_URI` in the build environment as well as at runtime, because pages are generated during the build.
- Pages are cached. After editing questions in the database, rebuild, or wait for the cache to refresh.
- `npm run db:seed` overwrites the stored copies of the bundled questions with the versions in `src/content`. Other questions in the database are left alone.

## Logo

The header and footer use `public/logo.png` on the light theme and `public/logo-dark.png` on the dark one. Sizes are set in `src/config/brand.ts`. The browser tab icon is `src/app/favicon.ico`.

## Add a question

1. Create a file in `src/content/questions`, using an existing one as a model.
2. Add it to the list in `src/content/questions/index.ts`.
3. Run `npm test`. The content tests check the structure, that both languages are present, and that C++ solutions compile (this needs `g++`).

Flow diagrams are plain data inside the question. A new simulation is a React component registered in `src/components/visuals/registry.tsx`.

## Where things live

| Folder | Purpose |
| --- | --- |
| `src/app/[lang]` | Pages, one URL per language |
| `src/app/api/v1` | Read-only JSON API |
| `src/components` | Layout, question and visual components |
| `src/content` | Categories and the bundled questions |
| `src/domain` | Types and validation rules shared by everything |
| `src/i18n` | Interface text in both languages |
| `src/server` | Environment, database, repositories and queries (never sent to the browser) |

## API

| Endpoint | Returns |
| --- | --- |
| `GET /api/v1/categories` | Categories with question counts |
| `GET /api/v1/questions?category=dsa` | Question summaries |
| `GET /api/v1/questions/{slug}` | One question, without its solution |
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
