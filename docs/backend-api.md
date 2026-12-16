# SmartDine backend API

All endpoints use /api as prefix. JSON requests. Money is integer paise (₹100 = 10000). Staff use Authorization: Bearer TOKEN. Customers use X-Session-Token. All IDs are MongoDB ObjectIds.

## Setup
Node 22.12+; npm install; copy .env.example to .env; set Atlas URI, JWT_SECRET (at least 32 random characters), ADMIN_EMAIL and ADMIN_PASSWORD (minimum 12 characters). Run npm run seed:admin once, then remove the seed password. Run npm run dev. Never commit credentials. Configure Razorpay test credentials only for online payment testing. Existing Atlas collections are used by explicit model collection names.

## Authentication
POST /auth/login {email,password}; GET /auth/me.

## Superadmin
GET, POST /admin/restaurants (POST {restaurant:{name,slug,address?,phone?},owner:{name,email,password}})
PATCH /admin/restaurants/:id {name?,address?,phone?,active?}
PUT /admin/restaurants/:id/subscription {plan,status,startsAt,endsAt}; GET /admin/subscriptions.

## Restaurant staff
All paths below start /restaurant. Owner creates staff, managers manage restaurant catalogs. All access scoped to staff restaurant, not a client-supplied tenant ID.
GET /profile; GET/POST /staff (POST {name,email,password,role}); PATCH /staff/:id {name?,role?,active?}.
GET/POST /branches {name,address?,active?}; PATCH /branches/:id.
GET/POST /categories {name,active?}; PATCH /categories/:id.
GET/POST /food-items {category,name,description?,imageUrl?,price,vegetarian?,available?}; PATCH /food-items/:id.
GET/POST /inventory {branch,name,unit,quantity,reorderLevel?}; PATCH /inventory/:id.
GET/POST /tables {branch,number,capacity?}; PATCH /tables/:id {number?,capacity?,active?}.
POST /tables/:id/rotate-qr returns a replacement QR; save/print it when returned.
POST /tables/:id/sessions opens one 8-hour session per table; GET /sessions; POST /sessions/:id/close.
GET /orders; GET /orders/:id; PATCH /orders/:id/status {status}.
Order transitions: pending -> accepted -> preparing -> ready -> served. Owner/manager may cancel pending or accepted unpaid orders without payment records.
POST /orders/:id/cash-payment (served orders only).
GET /requests; PATCH /requests/:id/resolve.
GET /feedback; GET /invoices; GET /subscription; GET /dashboard.
List endpoints return at most 100 records using ?limit=; full pagination is not implemented.

## Customers
POST /customer/session {qrToken} returns shared table-session token. The QR URL uses a fragment; frontend must extract it. Static printed QR links are shareable, so staff must explicitly open/close sessions; possession of QR and an open session grants table access. For stronger presence assurance add per-visit QR/PIN and customer-specific authorization.
GET /customer/menu; GET /customer/orders; POST /customer/orders {requestId:UUID,items:[{foodItem,quantity}],notes?}; GET /customer/orders/:id.
POST /customer/requests {kind:waiter|water|bill}; POST /customer/feedback {order,rating,comment?}.
POST /customer/orders/:id/payment creates a Razorpay order (served only); POST /customer/orders/:id/payment/verify {razorpay_order_id,razorpay_payment_id,razorpay_signature}. Server verifies captured payment and exact amount before marking paid and creating a receipt record.

## Socket.IO
Connect with auth.token (staff JWT). Server joins the restaurant room and emits orders:changed and requests:changed with record IDs. Fetch authorized records through REST. Staff reconnect after five minutes for credential revalidation. Customer uses REST polling.

## Scope and limitations
This is a backend MVP, not a certified POS or production payment system. Receipt records are not GST tax invoices. Razorpay webhooks, refunds, reconciliation/retry tooling, restaurant-specific merchant settlement, taxes, discounts, stock deduction, WhatsApp delivery, subscription collection/enforcement, password reset, audit logs, pagination, and branch-level staff authorization are not implemented. Subscription status is administrative metadata. Inventory is manual stock CRUD. Static QR session access is shared among table guests. Online payment ambiguity requires manual reconciliation. No real payments should be enabled before end-to-end testing and gateway compliance review. Test with a separate database when running integration tests. Atlas transaction support required. No credentials committed.
