# TravaIQ (TRIPMAVEN)

AI-powered travel planning — generate itineraries, estimate trip costs, manage credits and promo codes, and export trip PDFs.

## Features

- AI-generated itineraries and hotel recommendations
- Location-aware cost estimation (per person / per day) and detailed breakdowns
- Trip PDF export via Puppeteer
- User credit system with promo code redemption
- Admin endpoints for user and promo management and reporting

## Tech stack

- Backend: Node.js, Express 5, Mongoose (MongoDB), Puppeteer
- Frontend: React 19 + Vite, Tailwind CSS
- Database: MongoDB (local or Atlas)

## Repo structure (high level)

- `backend/` — Express API, Mongoose models, routes, DB utilities
- `frontend/` — Vite + React app, UI components and services
- `project.md`, `render.yaml` — project metadata

## Prerequisites

- Node.js (18+ recommended)
- npm or yarn
- MongoDB (local installation) or a MongoDB Atlas connection string

## Environment

Create a `.env` file in `backend/` with the following variables (example):

```
mongodb_url=mongodb://127.0.0.1:27017/tripmaven
FRONTEND_ORIGIN=http://localhost:5173
PORT=5000
```

Notes:
- The backend looks for `mongodb_url` (lowercase). If empty, it will attempt local fallbacks.
- Frontend may read a Vite-prefixed API URL if you add one (e.g. `VITE_API_URL`).

## Getting started (local development)

1. Backend

```bash
cd backend
npm install
# create .env as above
npm run dev    # requires nodemon (dev) or use `npm start` to run once
```

Backend will start on `http://localhost:5000` by default. Health check: `http://localhost:5000/health`.

2. Frontend

```bash
cd frontend
npm install
npm run dev    # runs Vite dev server (default port 5173)
```

Open the frontend at the Vite URL printed in the terminal (typically `http://localhost:5173`).

## Seed data

If present, the backend provides a `seed` script to populate demo data:

```bash
cd backend
npm run seed
```

## API overview

General:
- Root: `GET /` — basic confirmation
- Health: `GET /health` — server + DB status

Trips (`/trip`):
- `POST /trip/create` — create a new trip (requires user credits)
- `GET /trip/view-trip/:tripId` — fetch a trip by id
- `GET /trip/my-trips/:email` — list trips for a user
- `DELETE /trip/:tripId` — delete a trip
- `GET /trip/pdf/:tripId` — returns a PDF export for a trip

Users (`/user`):
- `GET /user/:email` — fetch user
- `PUT /user/:email` — create/update user profile

Promo codes (`/promo`):
- `POST /promo/redeem` — redeem a promo for credits
- `POST /promo/validate` — validate a promo code without redeeming
- `GET /promo/available` — list active promo codes

Admin (`/admin`) — protected/checked by an `adminEmail` header or param in code (for demo):
- `GET /admin/users` — list users
- `GET /admin/users/:email` — get user detail
- `POST /admin/users/credits` — adjust user credits
- `GET /admin/stats` — dashboard statistics
- Promo management endpoints: `GET /admin/promocodes`, `POST /admin/promocodes`, `PATCH /admin/promocodes/:id/toggle`, `DELETE /admin/promocodes/:id`, `GET /admin/promocodes/stats`

## Notes & troubleshooting

- If MongoDB is not reachable, the backend will run but many endpoints will return `503` with a message that the database is unavailable.
- Puppeteer is used to generate PDFs; in some environments you may need extra Chromium dependencies (or adjust Puppeteer options).
- CORS is configured in `backend/index.js` to allow common local dev ports; adjust `FRONTEND_ORIGIN` in your `.env` if necessary.

## Development commands

- Backend: `npm run dev` (nodemon), `npm start` (node)
- Frontend: `npm run dev` (Vite), `npm run build` (production build), `npm run preview`

## Contributing

If you want to contribute:

1. Fork the repo and create a branch for your feature.
2. Run the app locally following the steps above.
3. Open a PR describing the change.

## License

This project is released under the MIT License.

---

If you'd like, I can also:

- add a `.env.example` file
- add a short Docker Compose for local MongoDB + app
- generate a simple API Postman collection

Updated `README.md`.
