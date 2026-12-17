# 🤍 Mom Experience Journey | منصة رحلة الأمومة

A calm, playful, bilingual (Arabic RTL / English LTR) web platform for first-time mothers:
stage-by-stage guidance, smart daily planners, bite-sized guides, and a supportive community.

> ⚠️ **Medical disclaimer:** Content about sleep schedules, weaning, and food safety is
> for general information only and does not replace a pediatrician's advice.
> All health content must be reviewed by a qualified pediatrician before publishing.

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS (explicit bracketed values, e.g. `bg-[#FDF8F5]`, `rounded-[24px]`)
- Framer Motion
- Neon PostgreSQL + Drizzle ORM
- Auth.js (Google sign-in only, database sessions)
- next-intl (`/ar` and `/en` routes)

## Roadmap

- [x] Phase 0: Project setup
- [x] Phase 1: Visual identity (palette, fonts, RTL/LTR)
- [x] Phase 2: Database schema, seed, Google auth
- [x] i18n routing with next-intl
- [x] Phase 3: Header, Hero, "Why Khota", Essentials (placeholder), Stages section- [ ] Phase 4: Interactive stage navigator
- [x] Phase 5: Sleep planner (`/planners/sleep`) with onboarding modal, editable schedule, in-site reminders
- **Sleep logic:** `src/lib/sleep-logic.ts` (wake-window templates; total sleep ranges per WHO 2019). Wake windows are consumer guidance, not an official standard: pediatrician review required before launch.
- **Reminders** only appear while the site is open in a tab. Web push (table `push_subscriptions` already exists) is the planned next step.
- **Profile data** (`life_stage`, birth date, pregnancy month) is used for the sleep planner only for now.
- [x] Phase 6: Guides hub (`/guides`), food guide + food detail pages (content pending pediatric review)
- **Fonts:** Righteous (Latin) + Baloo Bhaijaan 2 (Arabic fallback) via `next/font/google`.
- **Images:** upload the contents of `public/images/` to Cloudinary, preserving subfolders but omitting the leading `images/` folder. For example, `public/images/foods/banana-avocado.jpg` must have the Cloudinary public ID `foods/banana-avocado.jpg`; `public/images/hero.jpg` uses `hero.jpg`. Set `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` in `.env.local`. Article images continue to use their article slug as the Cloudinary public ID.
- [ ] Phase 7: Screen-free play hub
- [x] Phase 8: Stage articles (`content/articles/<stage>/<slug>.<locale>.md`), written as Markdown files. See `content/articles/README.md`.
- **Articles:** `reviewed: false` articles are hidden in production unless `SHOW_UNREVIEWED_QA=true`. Article images use the article slug as the Cloudinary public ID (for example, `safe-sleep`).
- **Design:** card radius 16px, inner images 12px, large sections 20–24px; chips and buttons stay pill-shaped.
- [x] Phase 9: Weaning guide (`/guides/weaning`): Markdown articles in `content/articles/weaning/`.
- **Community** is fully real now (no static posts); home page questions are an editorial FAQ and link to `/community`.
- [~] Phase 10: Moms community UI done (static posts, local-only interactions); DB wiring pending
- [ ] Phase 11: Deployment

## Getting Started

```bash
npm install
cp .env.example .env.local   # then fill in your own values
npm run db:push              # create tables (development only)
npm run db:seed              # stages and rooms
npm run dev
```

Open http://localhost:3000 (redirects to `/ar`).

## Environment Variables

See `.env.example`. Never commit `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name used to load site images |
| `DATABASE_URL` | Neon pooled connection string |
| `AUTH_SECRET` | Generate with `npx auth secret` |
| `AUTH_GOOGLE_ID` | Google OAuth client ID |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret |

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start dev server |
| `npm run db:push` | Sync schema to the database (dev only) |
| `npm run db:seed` | Insert initial stages and rooms |
| `npm run db:studio` | Open Drizzle Studio |

## Project Structure

```
messages/            UI strings (ar.json, en.json)
src/
├── app/[locale]/    Pages (locale in the URL)
├── components/      UI components
├── db/              schema.ts, index.ts, seed.ts, queries.ts
├── i18n/            routing, request config, navigation helpers
├── lib/             Pure logic (e.g. sleep schedule) and helpers
└── proxy.ts         Locale routing (Next.js 16 replacement for middleware)
```

## Conventions

- **Colors:** bracketed hex only. Cream `#FDF8F5`, Sand `#F5ECE6`, Terracotta `#E88D67`,
  Sage `#7A9E7E`, Coral `#D96B6B`, Ink `#2B303A`, Taupe `#6B645C`.
- **RTL/LTR:** use logical properties (`ms-`, `ps-`, `start-0`, `text-start`), never `ml-`/`pl-`/`left-0`.
- **Content language:** DB content uses separate columns (`titleAr` / `titleEn`) and is
  chosen with `pick(locale, ar, en)`. UI strings live in `messages/*.json`.
- **Auth:** reading is public; posting, commenting, and voting require Google sign-in.
- **Images:** only use photos you have a license for (Unsplash/Pexels or your own). Never copy images from reference designs. Site image paths under `/images/` map to Cloudinary public IDs with the same subfolder structure.
- **Medical content:** items in `src/data/community-posts.ts` and `src/data/foods.ts` must be reviewed by a pediatrician before `reviewed: true`. In production, unreviewed items are hidden unless `SHOW_UNREVIEWED_QA=true`.
- **Brand:** the logo is the 3-footprint mark (`src/components/brand/khota-mark.tsx`) + wordmark; Arabic "خُطى" and English "Khota" are always both visible. Static copies live in `public/brand/` and `src/app/icon.svg`.

## License

TBD