# SmartDine

Scan. Order. Enjoy.

A planned multi-restaurant management platform with QR menus, orders, kitchen displays, waiter requests, billing and administration.

## Stack

- React, Vite, Tailwind CSS, React Router
- Node.js, Express, MongoDB Atlas, Mongoose
- Socket.IO for future real-time updates

## Structure

```text
SmartDine/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       └── styles/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── utils/
│   ├── tests/
│   ├── accounts/
│   ├── restaurants/
│   ├── tables/
│   ├── menu/
│   ├── orders/
│   ├── kitchen/
│   ├── payments/
│   ├── billing/
│   ├── notifications/
│   ├── feedback/
│   ├── inventory/
│   ├── subscriptions/
│   ├── app.js
│   └── server.js
└── docs/
```

## Local setup

Use Node.js 22.12 or newer and an accessible MongoDB Atlas deployment.

1. The SmartDine Atlas database and initial collections have been provisioned. Use the dedicated database user with readWrite access restricted to smartdine. Set or reset its password securely in Atlas, ensure your development IP is allowed, and copy the Drivers connection string. URL-encode special characters in the password. Do not publish your credentials.
2. Open a terminal in backend and run npm install. Copy .env.example to .env and set MONGODB_URI with the actual Atlas URI. Never commit .env.
3. Run npm run dev in backend. The API listens on http://localhost:8000.
4. In a second terminal, open frontend, run npm install and npm run dev. Open http://localhost:5173.
5. GET http://localhost:8000/api/health returns 200 and database connected when the server is ready.

The frontend Vite server proxies API requests during local development. For separate production deployments set VITE_API_BASE_URL and CLIENT_URL to the appropriate origins. The backend now includes JWT staff authentication, restaurant-scoped authorization, request validation, Socket.IO staff rooms, and a Razorpay verification foundation. See [backend API](docs/backend-api.md) for setup, endpoint contracts, and limitations. Set JWT_SECRET and seed the first superadmin before using protected endpoints.

## Checks

- Backend: npm test (does not require Atlas).
- Frontend: npm run build.

## Status

Backend MVP implementation added. Frontend MVP now includes role-based dashboards and guest QR ordering wired to business APIs. See [frontend guide](docs/frontend.md) for routes, setup and limitations. Atlas database and 15 collections were provisioned; application runtime, frontend build and gateway testing remain pending. Atlas credentials and deployment are not included.

## Demo and release

Atlas demo data is provisioned. See [release checklist](docs/release-checklist.md) for private demo QR generation, password changes, testing and deployment configuration. Runtime verification and live deployment remain pending.
