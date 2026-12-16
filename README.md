# SmartDine

Smart restaurant management and automation platform. Scan. Order. Enjoy.

## Planned stack

React + Tailwind CSS, Django REST Framework, PostgreSQL, Django Channels, Redis, and Razorpay.

## Project layout

```text
SmartDine/
├── frontend/          # React application
├── backend/           # Django API and real-time services
├── docs/              # Architecture and API documentation
├── .gitignore
└── README.md
```

The frontend is organized by customer, kitchen, waiter, cashier, owner, and super admin features. The backend is organized into domain-specific Django apps for accounts, restaurants, tables, menu, orders, kitchen, payments, billing, notifications, feedback, inventory, and subscriptions.

## Status

Initial directory scaffold only. Frameworks, dependencies, database and application logic are not yet initialized.
