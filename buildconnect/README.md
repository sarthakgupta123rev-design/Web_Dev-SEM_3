# BuildConnect: Hyperlocal Service Marketplace
FSD mini project (25VA351). Sarthak Gupta, 25003215410162, CSE-DS A, Semester III.
Stack: React, Node.js + Express, MongoDB.

## Run with Docker
    docker compose up --build -d
    docker compose exec app node seed.js
Open http://localhost:5000

## Run without Docker (Node 20+, MongoDB running)
    cd server && cp .env.example .env && npm install && npm run seed && npm run dev
    cd client && npm install && npm run dev      # second terminal, http://localhost:5173

**Seeding erases the database first.** Demo logins (password `demo123`): admin@demo.in, customer@demo.in, ravi@demo.in, meena@demo.in

## API
POST /api/auth/register, /api/auth/login; GET /api/services, /api/providers; POST /api/bookings;
PATCH /api/bookings/:id/status; POST /api/reviews (plus profile, notification, complaint and admin routes in server/routes.js).

## Booking lifecycle
Requested → Accepted / Rejected → In Progress → Completed → Review. Customers can cancel while Requested or Accepted.

## Test checklist (record your results)
Duplicate email, wrong password, empty search, missing booking fields, invalid status change, review before completion.

## Deploy on Render
Push to GitHub, create a Docker web service, set MONGO_URI (MongoDB Atlas) and a strong JWT_SECRET.
