# Existing project inspection

## Existing functionality

- React 19, Vite, TypeScript, Express, tRPC, Drizzle ORM and MySQL are already wired together.
- Public portfolio has an editorial dark hero, about, skills, projects and contact sections. The hero already uses a two-layer parallax visual.
- Public profile, skills and published projects are queried from MySQL; the contact form validates input and persists messages.
- Manus OAuth session handling is implemented. Admin tRPC procedures check the server-side database `role` before mutations.
- Admin currently supports listing/creating/deleting skills and projects, listing messages and changing message read state/deleting them.
- Drizzle schema and the initial users migration exist. Existing tests cover platform authentication and helper behavior.

## Incomplete functionality

- Admin has no profile editor, project/skill editing UI, reorder/publish controls, search/filter inbox, or overview activity feed. Overview counts omit certificates and database-backed recent activity.
- Experience, certificates, project image gallery, social links and site settings are absent from schema/API/UI.
- No Cloudinary integration or upload validation exists. CV/profile/project media fields are only URL text fields in the schema.
- No TalentBridge project details were supplied; current public entry is explicitly a placeholder and must not be presented as factual work.
- Public content has hard-coded fallback skills and a placeholder project; it includes no experience, certificates, CV download, or editable biography section. Social links point to generic example profiles.
- Database unavailable currently returns empty/default collections in read helpers, which can make an unconfigured deployment look like an empty portfolio.

## Errors and configuration problems

- `dev` and `start` scripts set `NODE_ENV` with Unix shell syntax, causing the reported Windows error. `dev:static` also uses Unix-only parameter expansion.
- `npm run db:push` is not a reliable workflow here: Drizzle generate creates a migration, and the scripts are pnpm-oriented. `drizzle.config.ts` requires a database URL even for migration tooling.
- README has stale generic platform instructions and documents pnpm rather than the requested npm workflow.
- Admin UI hides its query errors and successful/failed mutation behavior is inconsistent. Existing base admin CRUD is real, but currently limited.

## Missing dependencies

- `cross-env` is needed to make `NODE_ENV` scripts work on Windows and POSIX.
- No `node_modules` directory was present at inspection time, so dependencies have not been installed in this checkout.

## Database status

- Existing persistence is MySQL (`mysql2`) with Drizzle, not PostgreSQL/Prisma. The schema currently contains users, profile, projects, skills and contact messages.
- No local `.env`, `DATABASE_URL`, or database service configuration was present. The MySQL database and migrations therefore cannot be verified here.
- Admin identity uses Manus OAuth plus a database admin role; this is server-side authorization, not a custom password login. No public registration route exists.

## Recommended next development steps

1. Install dependencies and supply a MySQL URL and Manus OAuth project values; run migrations and confirm a designated admin account.
2. Expand schema/migrations and API for profile, experience, certificates, social links and site settings; add corresponding admin editors.
3. Complete project/skill update, ordering, visibility controls and inbox search/filter.
4. Add Cloudinary signed server-side upload/delete flows only after Cloudinary cloud name, key and secret are configured.
5. Replace generic links and factual placeholders with owner-provided URLs and TalentBridge details; wire CV/media assets.
6. Add rate limiting and deployment-specific origin/cookie/CSRF review, then run typecheck, tests, build and authenticated database-backed smoke tests.
