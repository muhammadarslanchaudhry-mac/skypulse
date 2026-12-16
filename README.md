# SkyPulse — Air Travel Booking System (LHPK6019)

A distributed full-stack Air Travel Booking System built with **React + Tailwind CSS**, **Node.js + Express + Socket.IO**, **MongoDB**, **Docker Compose**, and **GitHub Actions CI/CD**.

## Quick Start (Recommended: Docker Compose)

```bash
docker compose up --build
```

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api/health
- **MongoDB:** localhost:27017

## Local Development (Without Docker)

1. Start MongoDB locally on `mongodb://localhost:27017/air_travel_booking` (or set `MONGO_URI` in `backend/.env`).
2. Start Backend:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. Start Frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Demo Accounts (Auto-Seeded)
- **Customer:** `ali@skypulse.com` / `Customer123!`
- **Admin:** `admin@skypulse.com` / `Admin123!`

## Running Tests & Linting
```bash
# Backend
cd backend && npm run lint && npm test

# Frontend
cd frontend && npm run lint && npm test
```
