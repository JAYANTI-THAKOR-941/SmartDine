# SmartDine frontend

React 19, Vite, Tailwind CSS 4, React Router and Socket.IO client. The brand uses forest green, burnt orange, warm cream and white. Landing-page preview figures are illustrative, not actual sales.

## Start

Use Node.js 22.12+ and configure/run the backend first. In frontend run npm install and npm run dev. Vite proxies /api and /socket.io to localhost:8000. Open http://localhost:5173. For a separate production frontend, set VITE_API_BASE_URL to the backend HTTPS origin; set backend CLIENT_URL to the exact frontend origin and PUBLIC_MENU_URL to a reachable frontend origin. Vercel SPA rewrites included.

## Screens
- /, /features, /about, /login, /menu: public screens and table guest entry.
- /admin: platform overview, restaurants, subscriptions.
- /owner: overview, branches, staff (owner only), categories, food-items, tables, orders, requests, inventory, feedback, invoices, subscription.
- /kitchen: kitchen order workflow.
- /waiter: service orders, tables, requests.
- /cashier: served orders, cash payment recording, tables, receipts, requests.

Staff tokens are stored in sessionStorage for this MVP; server verifies each protected request. Customer session tokens are tab-local; guest QR fragment is removed after session exchange. Session tokens are shared per table on the backend, so they are not individual guest accounts. Staff Socket.IO refreshes with periodic polling fallback; guests use polling. Order price is calculated server-side in paise. The QR payload is available only at creation or replacement; save the generated code.

Razorpay test checkout is disabled by default. Enable VITE_ENABLE_TEST_PAYMENTS=true only with test backend keys. Frontend rejects non-test checkout keys; do not configure production keys before reconciliation/webhook and deployment review.

## Known limitations
No runtime/build/end-to-end verification performed by the repository editing connector. Run npm install, npm run build, backend tests, and role-based integration tests locally. APIs are limited to 100 list records and no full pagination. Table references in kitchen/cashier order cards are shortened database IDs because the backend does not populate table numbers. No image upload (HTTPS URL only), public registration, password reset, GST invoices, automatic subscriptions, stock deduction, WhatsApp, refund UI or payment reconciliation. Receipt display is not a tax invoice. Frontend uses test checkout only. Landing page data is explicitly illustrative. Phone QR access requires reachable backend and frontend URLs, not localhost. Browser crypto.randomUUID requires a secure context (HTTPS or localhost). The cart is in memory, not persisted across page reloads. A failed order retry with unchanged cart uses the same idempotency key while the page is mounted; check order history before retrying after a reload. Restaurant staff authorization remains enforced by the backend.
