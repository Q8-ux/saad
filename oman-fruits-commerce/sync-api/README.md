# Oman Fruits realtime order synchronization API

Keeps new web WhatsApp draft orders and employee phone orders in the dedicated Neon database. Does not merge or overwrite historical customer accounts from the unavailable Lovable service.

Required Render environment variables (must remain private): DATABASE_URL, SESSION_SECRET, BOOTSTRAP_USERNAME, BOOTSTRAP_PASSWORD.

Public: GET /health, GET /api/catalog, POST /api/public/orders (official customer website origin only).
Employee-authenticated: POST /api/staff/login; GET /api/staff/me, /api/staff/orders, /api/staff/customers?phone=, /api/staff/events; POST /api/staff/orders; PATCH /api/staff/orders/:id/status; POST /api/staff/change-password.

SSE notifications use Postgres LISTEN/NOTIFY. The desktop also polls for reconnection. On Render free instances may sleep, so delivery is not guaranteed to be literally immediate.

Public website orders remain in pending_whatsapp until an employee verifies the customer sent the WhatsApp message. No WhatsApp Business webhook is installed. Anonymous public posts are rate-limited and prices are computed server-side.
