# SEO Meta Optimizer Lite

A Shopify embedded app that audits, scores, and helps you improve the SEO health of every product in your store. Built with Remix, Polaris, and the Shopify Admin API.

---

## What It Does

- **SEO Scoring** — Each product gets a score out of 100 based on title length, meta description quality, and keyword usage.
- **Issue Detection** — Flags common SEO problems like missing meta descriptions, short titles, or absent keywords.
- **Inline Editing** — Edit SEO titles and meta descriptions right from the app, with changes pushed to Shopify instantly.
- **Product Detail Report** — View a full breakdown of any product's SEO health including pass/fail audit checks.
- **Auto-Sync via Webhooks** — When you update a product in Shopify, the app picks it up automatically and rescores it.
- **Reconciliation** — On app load, detects products that were added or removed from your store and keeps the local database in sync.
- **Dashboard** — At-a-glance analytics showing average scores, product counts, and issue breakdowns.

---

## Architecture

The codebase follows a modular structure to keep things clean and testable:

```
app/
├── components/
│   ├── products/         # Product-specific UI components
│   │   ├── ProductTable.jsx        # Sortable product list with actions
│   │   ├── ProductFilters.jsx      # Search bar and issue filters
│   │   ├── ProductDetailModal.jsx  # Full product detail/report popup
│   │   ├── SeoEditModal.jsx        # Edit SEO fields with validation
│   │   └── SeoAuditModal.jsx       # Pass/fail audit checklist
│   └── shared/
│       └── ScoreBadge.jsx          # Reusable score badge with color coding
├── constants/
│   ├── seo.js            # Score thresholds, page size, issue types
│   └── graphql.js        # GraphQL mutation strings
├── services/
│   ├── seo-scoring.server.js       # Pure scoring logic (no side effects)
│   ├── product-sync.server.js      # Bulk + single product sync from Shopify
│   ├── product-queries.server.js   # Filtered product fetching for the list page
│   ├── product-mutations.server.js # SEO field updates (Shopify + local DB)
│   └── product-reconcile.server.js # Detects added/removed products
├── utils/
│   ├── seo-helpers.js    # Display helpers (score tones, audit checks)
│   └── url.js            # URL builder for product list pagination
└── routes/
    ├── app.jsx           # Parent layout — runs reconciliation on app load
    ├── app._index.jsx    # Dashboard with analytics overview
    ├── app.products.jsx  # Product list with full CRUD and filtering
    └── webhooks.products.update.jsx  # Auto-resync on product changes
```

### Key Design Decisions

- **Services are framework-agnostic** — Scoring, syncing, and reconciliation logic lives in plain JS modules with no React dependencies.
- **Components are isolated** — Each UI piece handles only its own rendering. State management stays in route files.
- **Reconciliation runs once** — The parent layout (`app.jsx`) reconciles on initial load, with `shouldRevalidate = () => false` preventing reruns during navigation.
- **Webhooks fetch from the Admin API** — Instead of relying on the limited REST webhook payload, the handler makes a GraphQL call to get accurate SEO fields before rescoring.
- **Dirty form validation** — The edit modal tracks whether values actually changed before allowing saves, preventing unnecessary API calls.

---

## Tech Stack

| Layer       | Technology                                |
|-------------|-------------------------------------------|
| Framework   | [Remix](https://remix.run)                |
| UI Library  | [Shopify Polaris](https://polaris.shopify.com) |
| App Bridge  | [@shopify/app-bridge-react](https://shopify.dev/docs/apps/tools/app-bridge) |
| Database    | SQLite via [Prisma](https://www.prisma.io) |
| API         | Shopify Admin GraphQL API                 |
| Auth        | Shopify App Remix (OAuth + session mgmt)  |

---

## Getting Started

### Prerequisites

- **Node.js** v18.20+ ([download](https://nodejs.org/en/download/))
- **Shopify Partner Account** ([sign up](https://partners.shopify.com/signup))
- **Development Store** for testing ([create one](https://help.shopify.com/en/partners/dashboard/development-stores#create-a-development-store))
- **Shopify CLI** ([install](https://shopify.dev/docs/apps/tools/cli/getting-started))

### Install & Run

```bash
# Install dependencies
npm install

# Generate Prisma client and set up the database
npx prisma migrate reset
npx prisma generate

# Start the development server
shopify app dev
```

The CLI will handle tunneling, environment variables, and connecting to your Shopify Partner app.

### Database

The app uses SQLite by default (stored at `prisma/dev.sqlite`). For production, swap it out for PostgreSQL or MySQL by updating `prisma/schema.prisma` and your connection string. See the [Prisma docs](https://www.prisma.io/docs/orm/overview/databases) for details.

---

## Webhooks

The app subscribes to the following webhooks (configured in `shopify.app.toml`):

| Topic              | Handler                           | What It Does                       |
|--------------------|-----------------------------------|------------------------------------|
| `products/update`  | `webhooks.products.update.jsx`    | Fetches full product details from the Admin API and rescores SEO |
| `app/uninstalled`  | `webhooks.app.uninstalled.jsx`    | Cleans up session data             |
| `app/scopes_update`| `webhooks.app.scopes_update.jsx`  | Handles scope changes              |

---

## SEO Scoring Rules

Each product starts at 100 and loses points for:

| Issue              | Penalty | Condition                                       |
|--------------------|---------|------------------------------------------------|
| Title Too Short    | -15     | SEO title is under 30 characters               |
| Title Too Long     | -10     | SEO title is over 60 characters                |
| Meta Missing       | -30     | No meta description at all                     |
| Meta Too Short     | -20     | Meta description is under 120 characters       |
| Keyword Missing    | -25     | Primary keyword isn't found in meta description |

The primary keyword is derived from the first 2–3 words of the product title.

---

## Deployment

```bash
# Build the production bundle
npm run build

# Deploy to Shopify
npm run deploy
```

For hosting, see the [Shopify deployment docs](https://shopify.dev/docs/apps/deployment/web). Popular options include Heroku, Fly.io, and Vercel.

---

## Resources

- [Shopify App Remix documentation](https://shopify.dev/docs/api/shopify-app-remix)
- [Polaris component library](https://polaris.shopify.com)
- [Shopify Admin API reference](https://shopify.dev/docs/api/admin-graphql)
- [Remix documentation](https://remix.run/docs)
