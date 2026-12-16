# D3 — Unlisted YouTube Video Walkthrough Script (< 4 Minutes)

> **Important Brief Rules:**
> - Maximum **4 minutes** (aim for **3:30 – 3:45**).
> - Must show your screen and be narrated by **your own voice** (no AI/TTS voice).
> - Upload to YouTube as **Unlisted** and paste the link on page 1 of your D1 PDF report.

---

### 0:00 – 0:30 | Introduction & Architecture Overview
- **On screen:** Show `README.md` or `docker-compose.yml` and the running app at `http://localhost:3000`.
- **Say:** "Hi, I'm [Your Name], and this is my Air Travel Booking System, SkyPulse, built for LHPK6019 Full-Stack Development. It uses a distributed three-container architecture: a React and Tailwind CSS frontend served via Nginx, a Node.js Express and Socket.IO backend, and a MongoDB database."

### 0:30 – 1:30 | Core Functionality & Real-Time WebSockets Demo
- **On screen:** Open **two browser windows side by side** at `http://localhost:3000`.
- **Say:** "Here on the Home page, customers can search and filter flights by origin, destination, date, or price. Let's sign in as a customer in Window 1 using our JWT-authenticated login, and open Flight SP-101 in both windows."
- **Action:** Click seat `5A` in Window 1.
- **Say:** "Notice how selecting seat 5A in Window 1 immediately locks it in Window 2 via WebSockets, showing a live lock icon so another traveler cannot select it. Also notice the live viewer counter."
- **Action:** Fill passenger details in Window 1 and click **Confirm & Pay Now**.
- **Say:** "Once booked, the seat turns permanently booked in both windows, and the booking appears in My Bookings where the user can check in online, print an e-ticket, or cancel to release the seat."

### 1:30 – 2:20 | Admin CRUD & Live Flight Status Board
- **On screen:** Sign in as Admin in Window 1 (`/admin`) and open `/live-board` in Window 2.
- **Say:** "Next, I'll log in as an Admin to demonstrate full CRUD on flights. I can create a new flight, delete flights without active bookings, or change a flight's status and gate. When I change SP-101 from Scheduled to Boarding, Window 2's Live Flight Board updates instantly over WebSockets without refreshing."

### 2:20 – 3:15 | Automated Testing & Static Analysis
- **On screen:** Terminal showing `npm run lint` and `npm test` in `backend` and `frontend`.
- **Say:** "For quality assurance, I implemented ESLint static analysis, Jest unit tests for fare calculation, Supertest integration tests with an in-memory MongoDB server verifying JWT auth and double-booking prevention, and Vitest component tests for the React frontend. Here you can see all tests passing."

### 3:15 – 3:45 | GitHub Actions CI/CD Pipeline & Wrap-Up
- **On screen:** Show `.github/workflows/ci.yml` (or your GitHub Actions tab with green checkmarks).
- **Say:** "Finally, every push triggers our GitHub Actions CI/CD pipeline, which runs ESLint, backend and frontend test suites, builds the production bundle, and validates the Docker Compose configuration. Thank you for watching!"
