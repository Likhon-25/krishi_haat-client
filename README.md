# KrishiHaat

KrishiHaat is a farm-to-home harvest pre-order platform for Bangladesh. It connects buyers directly with verified farmer groups (operators) so buyers can pre-order fresh produce from upcoming harvests, pay online in BDT, and track their orders from confirmation through delivery. Operators publish and manage harvest batches, while admins verify operators, manage crop categories, and monitor platform activity.

## Live URLs

- **Live Site:** https://krishihaat-client-rust.vercel.app
- **Backend API:** https://krishihaat-server-vert.vercel.app
- **Client Repository:** https://github.com/Likhon-25/krishi_haat-client
- **Server Repository:** https://github.com/Likhon-25/krishi_haat-server

## Admin Credentials

> Replace the placeholders below with the admin email and password before final submission.

| Field | Value |
| --- | --- |
| Email | `YOUR_ADMIN_EMAIL` |
| Password | `YOUR_ADMIN_PASSWORD` |

## Key Features

### Public Pages

- Responsive landing page with harvest highlights and crop categories.
- Harvest Batches page with server-side search, category and district filters, sorting, and pagination. Filters stay in the URL so reloads keep the same results.
- Batch Details page with produce information, available stock, pricing, delivery charge, harvest date, operator summary, and a sold-out state.
- AI Harvest Assistant page reachable from the navbar.
- About page.

### Buyer (User)

- Register or log in with email/password or Google, then update profile details and photo.
- Pre-order form with read-only name/email, phone, delivery district, delivery address, and quantity (kg), plus a live price summary.
- Client and server validation for whole-number quantities, minimum order, available stock, open status, and harvest date.
- Stripe Checkout payment flow. Orders are created as `pending / unpaid`, and successful payment verification updates them to `confirmed / paid`, creates a `VALID` payment record, and reduces batch stock atomically to prevent overselling.
- My Orders list with order status and payment status badges, status filters, and responsive table/card layouts.
- Payment History with batch/crop, amount, transaction ID, payment method, status, and date.
- AI storage tips and recipe suggestions from the Batch Details page.

### Operator (Farmer Group)

- Operator accounts require admin verification before creating or managing batches.
- Dashboard overview with total batches, open batches, total kg sold, and total revenue calculated with MongoDB aggregation pipelines.
- Add Batch form with active crop categories, harvest details, pricing, delivery charge, and image upload. Images are stored through ImgBB when `IMGBB_API_KEY` is configured on the server, with a local upload fallback in development.
- My Batches management: edit open batches, delete batches without paid/active orders, and use confirmation modals for destructive actions.
- Batch fulfillment controls: `Mark Dispatched` for open batches, `Mark Delivered` for dispatched batches, and `Cancel Batch` for open batches. Batch status changes automatically update the related confirmed or dispatched orders.
- Batch Orders page showing buyer name, phone, delivery district/address, quantity, amount, order status, and payment status, with a summary of total orders, kg sold, kg left, and revenue.
- AI helper on Add Batch page for generating a batch description and suggesting a price per kg.

### Admin

- Overview dashboard with total users, total operators (including pending verification), total batches, and total revenue, plus a revenue-by-crop-category chart built from aggregated payment data.
- Manage Crops: create, edit, activate/deactivate, and delete crops only when no batch uses them.
- Manage Users: filter by role and verify or unverify operators.
- All Batches: read-only table with operator, crop, harvest date, sold/total kg, status, and status filters.
- Transactions: all payment records with transaction ID, buyer, operator, crop, amount, method, status, date, status filters, and total valid revenue.

### Security

- BetterAuth authentication with JWT tokens sent as `Authorization: Bearer <token>` to the Express API.
- `verifyToken`, role-based middleware, and verified-operator middleware protect private API routes.
- Buyer and operator data is derived from the token session rather than request bodies or URLs.
- Public batch listing and details exclude operator email addresses.
- Profile updates cannot change protected fields such as `role` or `isVerified`.
- Server-side validation and server-calculated order totals.
- Secrets are kept in environment variables and API keys stay on the server.

## AI Features

KrishiHaat uses the Google Gemini API through the Express server only; the API key is never exposed to the browser. All AI requests go through the `/api/ai/*` endpoints. The UI includes loading states and friendly error messages for failures and free-tier rate limits.

1. **AI Harvest Assistant (`/assistant`)**
   - Reachable from the public navbar.
   - Signed-in buyers can ask about open harvest batches, prices, districts, pre-ordering, and produce tips.
   - The server sends live open batch data and active crops from MongoDB to Gemini, so recommendations are based on real KrishiHaat listings instead of invented batches.
   - Returns a short answer and matching batch recommendation cards.

2. **Storage Tips & Recipe Ideas**
   - Available on the Batch Details page for signed-in buyers.
   - Generates practical storage tips and two simple recipe ideas for the selected crop/batch.
   - Calls `POST /api/ai/storage-tips`.

3. **Operator Writing & Pricing Helper**
   - Available on the Operator Add Batch page for verified operators.
   - Generates a buyer-friendly batch description from crop, district, harvest date, price, and farm name.
   - Suggests a fair price per kg in BDT using current open batches as context.
   - Calls `POST /api/ai/operator-helper`.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Lucide React |
| Backend | Node.js, Express.js, TypeScript, modular architecture (route/controller/service/model) |
| Database | MongoDB with Mongoose |
| Authentication | BetterAuth, MongoDB adapter, JWT, role-based middleware |
| Payments | Stripe Checkout (BDT) |
| AI | Google Gemini API |
| Image Storage | ImgBB (production) with local upload fallback |
| Deployment | Vercel (client and Express server) |

## npm Packages Used

### Client (`krishi_haat-client`)

| Package | Purpose |
| --- | --- |
| `next` | App Router, routing, server/client components |
| `react`, `react-dom` | UI runtime |
| `better-auth` | Authentication client/server integration |
| `@better-auth/mongo-adapter` | BetterAuth MongoDB database adapter |
| `mongodb` | MongoDB driver used by BetterAuth |
| `framer-motion` | UI animations |
| `lucide-react` | Icon library |
| `@base-ui/react` | Accessible UI primitives |
| `class-variance-authority` | Component style variants |
| `cn` | Class name utility |
| `shadcn` | shadcn UI components/tooling |
| `tw-animate-css` | Tailwind animation utilities |
| `tailwindcss`, `@tailwindcss/turbopack` | Tailwind CSS and Turbopack integration |
| `typescript` | Type checking |
| `eslint`, `eslint-config-next` | Linting |
| `@types/node`, `@types/react`, `@types/react-dom` | TypeScript type definitions |

### Server (`krishi_haat-server`)

| Package | Purpose |
| --- | --- |
| `express` | REST API and routing |
| `mongoose` | MongoDB models and aggregation pipelines |
| `better-auth` | Auth integration/JWT setup |
| `cors` | Cross-origin requests from the client |
| `dotenv` | Loading server environment variables |
| `jose` | Verifying JWTs against BetterAuth JWKS |
| `jsonwebtoken` | JWT utilities |
| `stripe` | Stripe Checkout session creation and verification |
| `typescript` | Type checking |
| `tsx` | Running TypeScript server in development |
| `@types/express`, `@types/node`, `@types/jsonwebtoken` | TypeScript type definitions |

## Environment Variables

No secret values are stored in the repository.

### Client (`.env.local`)

- `NEXT_PUBLIC_API_URL` — deployed Express API URL
- `NEXT_PUBLIC_APP_URL` — deployed client URL
- `BETTER_AUTH_URL` — client auth base URL
- `BETTER_AUTH_SECRET` — BetterAuth secret
- `MONGODB_URI` — MongoDB connection string for BetterAuth
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` — Google OAuth credentials

### Server (`.env`)

- `DB_USER`, `DB_PASSWORD` — MongoDB credentials
- `STRIPE_SECRET_KEY` — Stripe secret key
- `CLIENT_URL` — deployed client URL used for CORS and payment redirects
- `BETTER_AUTH_URL` — client auth URL used to verify JWT issuer/audience
- `GEMINI_API_KEY` — Google Gemini API key (server only)
- `IMGBB_API_KEY` — ImgBB API key for production image uploads

## Getting Started

### Client

```bash
cd krishi_haat-client
npm install
npm run dev
```

Runs at `http://localhost:3000`.

### Server

```bash
cd krishi_haat-server
npm install
npm run dev
```

Runs the Express API with `tsx watch` and connects to MongoDB using the environment variables above.
