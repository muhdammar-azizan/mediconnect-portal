# mediconnect-portal

Teleconsultation and Patient Management Portal prototype (BCN3243).
Node.js, Express and EJS with Oracle Autonomous Database, OCI Identity Domains login and OCI Language.

## Run locally

Requires Node.js 22.12 or newer.

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the empty values
3. `npm run db:user` (once, creates the application database user)
4. `npm run db:setup` (tables and dummy data)
5. `npm run dev`, then open http://localhost:3000

`npm run db:setup -- --reset` drops all tables and starts again.

Use dummy data only. See `docs/deployment-guide.md` for the server setup.
