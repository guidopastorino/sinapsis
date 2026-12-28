# Sinapsis

Sinapsis lets companies create an AI customer service agent, feed it with their own documents and share it through a public link. Customers chat without an account, and the agent answers in the language they write in.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Drizzle ORM, PostgreSQL 18 with pgvector, Redis, Better Auth, Vercel AI SDK and Amazon Bedrock (Nova Lite for chat, Titan Text Embeddings V2 for search).

## Run it locally

You need Node.js 22 or later, pnpm, and Docker with the `pgvector/pgvector:pg18` and `redis:7.4-alpine` images. Compose never downloads images: it fails if one is missing.

```bash
pnpm install
cp .env.example .env   # then fill in the empty values
pnpm services:up       # PostgreSQL and Redis
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000, create an account and a company, upload a PDF or TXT in **Conocimiento** and publish the agent in **Agente**.

### Bedrock credentials

The app needs an IAM user that can call `bedrock:InvokeModel` and `bedrock:InvokeModelWithResponseStream` on these two models in `us-east-1`, and nothing else:

- `amazon.nova-lite-v1:0`
- `amazon.titan-embed-text-v2:0`

Each chat message makes at least three Nova Lite calls and one Titan call, and every uploaded document makes one Titan call per 600 characters. Check the account's requests-per-minute quotas for both models before going live.

### Mercado Pago

The Pro plan is a monthly subscription. To pay it, each company gets its own Mercado Pago plan, which is only a payment link: the subscription is created when the customer pays, and the plan it came from tells which company paid. The link is reused until then, and closed after the payment. It needs:

- `MERCADOPAGO_ACCESS_TOKEN`: production access token of the application. Subscriptions have no test credentials, so to test use the production token of an application created with a **seller test account**, and pay with a **buyer test account** of the same country.
- `MERCADOPAGO_WEBHOOK_SECRET`: secret signature of the application's webhooks.

In the application's Webhooks section, set the URL `https://<your domain>/api/webhooks/mercadopago` and turn on the events **Planes y suscripciones** and **Pagos**.

Mercado Pago cannot reach or return to `localhost`: to test locally, open a tunnel and set `NEXT_PUBLIC_APP_URL` and `BETTER_AUTH_URL` to its HTTPS address. Pay in a browser window where only the buyer test account is signed in, because the checkout uses that session.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Development server |
| `pnpm build` / `pnpm start` | Production build and server |
| `pnpm lint` / `pnpm format` | Check or fix with Biome |
| `pnpm typecheck` | TypeScript |
| `pnpm test` | Unit tests |
| `pnpm db:generate` | Create a migration from schema changes |
| `pnpm db:migrate` | Apply migrations |
| `pnpm services:down` | Stop PostgreSQL and Redis |

## How an answer is made

1. The customer's message is classified by language, and rewritten into search queries and keywords (`src/server/chat`).
2. The company's fragments are searched by vector similarity and by words, and both rankings are merged (`src/server/knowledge`).
3. Nova Lite answers in the customer's language using only those fragments.

## Plans and usage

Prices and limits are in `src/lib/plans.ts`. Before calling the AI, `takeResponse` (`src/server/billing/usage.ts`) counts the answer in PostgreSQL or refuses it when the plan has none left. Failed answers are given back.

- **Free**: counts by calendar month in Argentina. The team's own tests also count.
- **Pro**: starts when Mercado Pago approves the first charge, and each approved renewal starts a new period from zero. A late renewal keeps Pro for 3 days. After cancelling, Pro lasts until the paid month ends.

Notifications only trigger a sync: status and charges are always read from Mercado Pago's API. The app also checks by itself when a charge is due, so a lost notification delays an activation but does not lose it.

## Data isolation

Every query is limited to one company. In the dashboard the company comes from the session, never from the request; in the public chat, from the link's slug.

## Deploy

Set the variables of `.env.example` in Vercel: the pooled Neon URL in `DATABASE_URL`, the direct one in `DATABASE_URL_UNPOOLED`, and the Upstash `rediss://` URL in `REDIS_URL`. Run `pnpm db:migrate` against the direct URL before the first deploy.
