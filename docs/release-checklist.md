# SmartDine release checklist

## Demo
Atlas Cluster0, smartdine database: one demo restaurant (smartdine-demo), one branch, six categories, 50 vegetarian sample dishes, ten tables, eight inventory records, six demo staff accounts and a trial subscription. Login addresses end in .test; they are not real inboxes. Temporary random passwords are supplied privately, not in Git. Change passwords before production.

Configure the actual Atlas URI and a random JWT_SECRET (minimum 32 characters). Set PUBLIC_MENU_URL to the reachable frontend URL. In backend run npm install, then npm run seed:demo -- --rotate-qr to generate printable QR images under demo-output (gitignored). Existing table QR hashes were created without retaining raw tokens; regenerate before scanning. Owner UI Replace QR is an alternative. Password reset for demo users can be performed locally with npm run seed:demo -- --reset-demo-passwords.

## Verify
1. Run backend npm test, npm run dev; frontend npm install, npm run build, npm run dev.
2. Sign in as demo superadmin; verify restaurant. Owner verifies catalog, generates QR. Waiter opens session. Guest scans, adds dishes, orders. Kitchen accepts, prepares, marks ready. Waiter serves. Cashier records test cash. Guest verifies payment and feedback. Close table session.
3. Test wrong credentials, JWT expiry, cross-tenant access, invalid QR, duplicate order retries, denied role actions and mobile layout.
4. Configure only Razorpay test keys and VITE_ENABLE_TEST_PAYMENTS=true, verify captured amount. Do not use live payments until webhook, refund, reconciliation and settlement compliance are complete.
5. Use render.yaml to deploy backend (free plan may sleep), set secrets in dashboard. Deploy frontend through Vercel with frontend root and VITE_API_BASE_URL. Set backend CLIENT_URL and PUBLIC_MENU_URL to real frontend origin. Verify health, HTTPS, QR and Socket.IO. Restrict Atlas network access appropriately.
6. Before production, rotate demo passwords, disable demo accounts, verify backups and monitoring. GST invoices require verified legal/tax details. No automatic subscription billing yet. External notification credentials and opted-in recipients are not configured.

## Advanced code

See [advanced features](advanced-features.md) for coupons, receipt PDFs, account recovery, Cloudinary, stock recipes, reports, audit, notifications and CI. These implementations require runtime and provider verification; do not treat code as a production certification.
