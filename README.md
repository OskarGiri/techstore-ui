# CoreVolt

An e-commerce storefront for laptop hardware — motherboards, SSDs, keyboards, batteries
— built around one idea: **you should never have to guess whether a part fits.**

Shoppers pick their laptop model once, and the whole catalogue filters to parts verified
compatible with it.

Built with Next.js 16 (App Router), React 19, Prisma 7 and SQLite.

---

## Features

**Storefront**
- Laptop model search with a persistent model selection
- Compatibility checker on every product
- Catalogue browsing with filters, condition badges and spec tabs
- Cart, checkout and shipping calculation
- Order confirmation and lookup by order number

**Accounts**
- Signup, login and JWT session cookies
- Password reset over email
- Rate limiting on auth endpoints

**Payments**
- eSewa ePay v2 integration with signature verification
- Server-side callback verification and payment status transitions

**Admin panel** (`/admin`, role-gated)
- Dashboard with revenue chart
- Product, order, user and category management
- Payments overview and store settings

---

## Getting started

**Requirements:** Node.js 20+

```bash
npm install
cp .env.example .env      # then edit the values — see below
npx prisma migrate dev    # create the SQLite database
npm run db:seed           # load the catalogue and create the admin user
npm run dev
```

Open <http://localhost:3000>. The admin panel is at `/admin` — sign in with the
`ADMIN_EMAIL` / `ADMIN_PASSWORD` you set in `.env`.

---

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | yes | SQLite file path, e.g. `file:./dev.db` |
| `AUTH_SECRET` | yes | Signs session JWTs. Use a random 32+ byte string. |
| `ADMIN_EMAIL` | yes | Seeded admin account |
| `ADMIN_PASSWORD` | yes | Seeded admin password |
| `APP_BASE_URL` | yes | Public base URL, used for payment callbacks |
| `ESEWA_PRODUCT_CODE` | no | Defaults to eSewa's public sandbox credentials |
| `ESEWA_SECRET` | no | Set for a real merchant account |
| `ESEWA_GATEWAY_URL` | no | Override for production |
| `ESEWA_STATUS_URL` | no | Override for production |

`.env` is gitignored. Never commit real secrets — `.env.example` is the template.

---

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run db:seed` | Seed catalogue and admin user |
| `npm run db:studio` | Open Prisma Studio |

---

## Project layout

```
app/            routes — storefront, auth, checkout, admin, API handlers
components/     React components and CSS modules
lib/            data access, auth, payments, business logic
prisma/         schema and seed script
public/brand/   logo assets
```

---

## Branching

| Branch | Purpose |
|---|---|
| `main` | Stable, released |
| `develop` | Integration |
| `feature/*` | One feature per branch, merged into `develop` with `--no-ff` |

---

## License

Not currently licensed for reuse.
