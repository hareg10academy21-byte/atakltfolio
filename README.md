# Atakltfolio

Personal portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Prisma, and PostgreSQL. The original Manus implementation is retained in `legacy-manus/` as a migration reference.

## Requirements

- Node.js 22 LTS and npm
- PostgreSQL
- Optional Cloudinary account for profile/project/certificate media uploads

## Local setup (Windows PowerShell)

1. Install PostgreSQL and start its Windows service (Services app; the service is typically named `postgresql-x64-17`). In pgAdmin, create a database named `atakltfolio`, or use `psql` to run `CREATE DATABASE atakltfolio;`.
2. Copy `.env.example` to `.env`. Set `DATABASE_URL` to your local PostgreSQL database, `ADMIN_EMAIL` to your email, `ADMIN_PASSWORD` to a unique password of at least 12 characters, and `AUTH_SECRET` to a random value of at least 32 characters. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`.
3. Run:

```powershell
npm install
npx prisma validate
npm run db:generate
npm run db:deploy
npm run db:seed-admin
npm run dev
```

Use `npm run db:migrate` while developing schema changes. `db:deploy` applies existing migrations. The admin seed uses the local `.env` values and rejects placeholders; there is no public admin registration.

The public site is [http://localhost:3000](http://localhost:3000). Admin login is [http://localhost:3000/admin/login](http://localhost:3000/admin/login); dashboard is [http://localhost:3000/admin/dashboard](http://localhost:3000/admin/dashboard).

## Cloudinary (optional)

Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to the local `.env` from your Cloudinary dashboard, then restart the app. Keep the API secret server-only; never use a `NEXT_PUBLIC_` prefix for it. Supported uploads are JPEG, PNG, WebP, and PDF up to 5 MB.

## Checks

```powershell
npm run typecheck
npm run lint
npm run build
```

See [FINAL-IMPLEMENTATION-REPORT.md](FINAL-IMPLEMENTATION-REPORT.md) for current verification status, database setup details, and remaining integration checks. Never commit `.env` or share its values in chat.
