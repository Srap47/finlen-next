# Finlens · Finance Dashboard (Next.js)
[🔗 Live Demo](https://finlen-next-qb84xgk9r-sohommister-gmailcoms-projects.vercel.app/)
A production-grade personal finance dashboard built with **Next.js 14 App Router**, **Recharts**, and zero UI libraries — all styling is hand-written CSS with design tokens.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Run development server
npm run dev

# 3. Open in browser
open http://localhost:3000
```

That's it. The app auto-redirects from `/` → `/dashboard` and seeds 6 months of realistic mock data on first load.

### Build for production
```bash
npm run build
npm start
```

---

## 📁 Project Structure

```
finlens/
├── app/
│   ├── layout.jsx             # Root layout — AppProvider lives HERE (single instance)
│   ├── page.jsx               # Redirects / → /dashboard
│   ├── not-found.jsx          # 404 page
│   ├── globals.css            # All styles: tokens, layout, components, responsive
│   ├── dashboard/
│   │   └── page.jsx           # Dashboard overview page
│   ├── transactions/
│   │   └── page.jsx           # Transactions list page
│   └── insights/
│       └── page.jsx           # Analytics & insights page
│
├── components/
│   ├── Sidebar.jsx            # Navigation, role switcher, collapse
│   ├── Topbar.jsx             # Page title, theme, export, add button
│   ├── SummaryCards.jsx       # 4 KPI cards with MoM deltas
│   ├── TransactionTable.jsx   # Full table with search/filter/sort/pagination
│   ├── charts/
│   │   └── Charts.jsx         # TrendChart, BarChart, CategoryBreakdown, Heatmap
│   └── ui/
│       ├── TxModal.jsx        # Add / Edit transaction modal
│       └── Toast.jsx          # Toast notification renderer
│
├── context/
│   └── AppContext.jsx         # Global state: txns, role, theme, toasts + all mutations
│
├── lib/
│   └── utils.js               # Pure helpers: formatINR, abbr, getMonthKey, sumBy, etc.
│
├── jsconfig.json              # @ path alias config
├── next.config.js
└── package.json
```

---

## ✨ Features

### Dashboard (`/dashboard`)
- **4 Summary Cards** — Total Balance, Monthly Income, Monthly Expenses, Savings Rate, each with month-over-month delta badge (↑ green / ↓ red)
- **Balance Trend** — Recharts AreaChart with gradient fill; switchable between 3 / 6 / 12 months
- **Income vs Expenses** — Recharts BarChart, last 6 months side-by-side
- **Category Breakdown** — Proportional bars with percentage labels
- **Recent Activity** — Last 5 transactions with quick link to full table

### Transactions (`/transactions`)
- Full sortable table: Date · Description · Category · Type · Amount
- **Live search** — filters by description and category simultaneously
- **Type filter** — All / Income / Expense
- **Category filter** — dynamic from actual data
- **Column sorting** — Date and Amount, ascending/descending toggle with visual indicator
- **Pagination** — 10 rows/page, smart ellipsis for large datasets
- **Add / Edit / Delete** — Admin only, via animated modal with validation
- **Empty state** — friendly message when filters return nothing

### Insights (`/insights`)
- **4 KPI cards** — Top category, MoM expense change, Savings rate, Avg transaction
- **Monthly comparison** — dual income/expense bar rows for last 6 months
- **Top categories ranked** — numbered ranking with percentage bars
- **Day-of-week heatmap** — which days have the most spending, glow effect on high days

### Role-Based UI
| Feature | Admin | Viewer |
|---|---|---|
| View all data | ✅ | ✅ |
| Add transaction button | ✅ | hidden |
| Edit / Delete in table | ✅ | hidden |
| Export CSV | ✅ | ✅ |
| Theme toggle | ✅ | ✅ |

Switch roles instantly in the sidebar dropdown — UI updates immediately across all pages with no page reload because state lives in a single shared `AppContext`.

### State Management
`AppContext` is the **single source of truth**, instantiated once in `app/layout.jsx` and shared across all pages via Next.js's shared component tree. This is the key architectural fix from the skeleton code — the skeleton mounted `AppProvider` inside each page independently, meaning role changes on one page were invisible to another.

| State | Where | Why |
|---|---|---|
| `txns` | AppContext | shared across pages, persisted to localStorage |
| `role` | AppContext | controls UI elements globally |
| `theme` | AppContext | applied as `data-theme` on `<html>` |
| `toasts` | AppContext | ephemeral, consumed by `<Toasts />` in layout |
| Search / filters / sort / page | Local `useState` | belongs to the component that owns that view |

### Additional Features
- **Dark / Light mode** — CSS custom properties swap via `data-theme` attribute; persisted to localStorage
- **localStorage persistence** — transactions survive page refresh
- **Seed data** — 6 months of realistic Indian finance data generated on first visit
- **CSV Export** — all transactions exported as a downloadable CSV
- **Collapsible sidebar** — icon-only mode with smooth CSS transition
- **Toast notifications** — success / error / default variants, auto-dismiss after 3.2s
- **Form validation** — modal prevents save with missing/invalid fields
- **Responsive design** — 4-col → 2-col → 1-col grid; sidebar hidden on mobile
- **404 page** — friendly not-found with back navigation
- **Staggered animations** — `slideUp` keyframe with `animation-delay` on page load

---

## Design System

| Token | Dark value | Light value |
|---|---|---|
| `--bg` | `#06080f` | `#f2f5fc` |
| `--surface` | `#0e1525` | `#ffffff` |
| `--accent` | `#e8ff47` (chartreuse) | `#8aaa00` |
| Display font | Sora | same |
| Mono font | IBM Plex Mono | same |
| Body font | Mulish | same |

All colors are CSS custom properties. Components reference tokens only — no hardcoded hex values in JSX. Light mode overrides ~12 tokens on `[data-theme="light"]`.

---

## Key Architectural Decisions

**Why `AppProvider` in `layout.jsx`?**
Next.js App Router renders `layout.jsx` once as the persistent shell. Mounting the provider here means all pages share the exact same state instance — role changes, new transactions, and theme updates propagate everywhere instantly.

**Why hand-written CSS instead of Tailwind?**
Full control over design tokens, animations, and responsive breakpoints without configuration or purge setup. The CSS is structured in clear sections and uses custom properties throughout, making it easy to retheme.

**Why Recharts for charts?**
Recharts is the most battle-tested React charting library, works seamlessly with SSR/RSC boundaries (used as client components), and supports responsive containers natively. The custom tooltip component ties chart styling to the design system.

**Why local state for filters/sort/pagination?**
These are view-local concerns — the Transactions page owns them, and they don't need to survive navigation. Keeping them in `useState` within `TransactionTable` avoids unnecessary global state pollution and makes the component self-contained and reusable.

---

## Assumptions

- Currency is **₹ INR** throughout
- "Total Balance" = cumulative income − cumulative expenses across all time
- Savings Rate = `(Monthly Income − Monthly Expenses) / Monthly Income × 100`
- Seed data generates ~10–15 expense transactions + salary + optional freelance per month, 6 months back
- Day-of-week heatmap aggregates all historical expense data (not just current month)

---

## 👤 Author

**Sohom Banerjee**

- GitHub: [github.com/Srap47](https://github.com/Srap47)
- Email: sohommister@gmail.com
- LinkedIn: [linkedin.com/in/sohom-banerjee-863775225](https://www.linkedin.com/in/sohom-banerjee-863775225/)
