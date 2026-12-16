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

1. In Atlas, create a database user with appropriate access to the smartdine database. Add your development IP to the network access list. Copy the Drivers connection string and replace placeholders; URL-encode special characters in the password.
2. Open a terminal in backend and run npm install. Copy .env.example to .env and set MONGODB_URI with the actual Atlas URI. Never commit .env.
3. Run npm run dev in backend. The API listens on http://localhost:8000.
4. In a second terminal, open frontend, run npm install and npm run dev. Open http://localhost:5173.
5. GET http://localhost:8000/api/health returns 200 and database connected when the server is ready.

The frontend Vite server proxies API requests during local development. For separate production deployments set VITE_API_BASE_URL and CLIENT_URL to the appropriate origins. Production authentication, tenant authorization, validation, secure Socket.IO rooms and payment verification are not yet implemented.

## Checks

- Backend: npm test (does not require Atlas).
- Frontend: npm run build.

## Status

Initial MERN foundation. The dashboard is a development preview, and business modules remain placeholders. Atlas credentials and deployment are not included.
