# D3 — 3-Minute Video Recording Script & Instructions

> **Brief Rules (Must Follow):**
> - **Maximum 4 minutes** (this script is timed for **3:00** so you are safely within the limit).
> - **Must show your screen** and be narrated by **your own real voice** (computer-generated / AI voice is strictly NOT allowed).
> - **Upload to YouTube as `Unlisted`** (must remain accessible for at least 2 months after submission).
> - Paste the YouTube link on **Page 1** of your D1 PDF Report.

---

## Part 1: Step-by-Step Recording Instructions

### Before You Record (2-Minute Setup)
1. **Make sure the app is running:** Open `http://localhost:3000` in your browser.
2. **Open TWO browser windows side by side** (Left window = Customer, Right window = Second Traveler / Live Board) so you can show real-time WebSockets clearly.
3. **Open a PowerShell terminal** in `C:\Users\Lenovo\.gemini\antigravity\scratch\air-travel-booking-system` so you can quickly run tests at the 2:00 mark.
4. **Open your GitHub Actions tab** in a browser tab: `https://github.com/muhammadarslanchaudhry-mac/skypulse/actions` (already green!).
5. **Screen Recorder:**
   - **Windows 11/10 Built-in:** Press `Win + G` (Xbox Game Bar) or use **OBS Studio** (free) / **Clipchamp**.
   - Make sure your **microphone is unmuted** and test a 5-second clip first to check audio clarity.

---

## Part 2: Exact 3-Minute Narration Script

### [0:00 – 0:25] Introduction & Architecture
- **On Screen:** Show `http://localhost:3000` (and briefly show `docker-compose.yml` or `README.md` in VS Code / Antigravity).
- **Read Aloud:**
  > "Hello, my name is Muhammad Arslan, and this is my Air Travel Booking System, **SkyPulse**, developed for LHPK6019 Full-Stack Development. The system is built with a distributed three-container architecture using **React and Tailwind CSS** on the frontend, **Node.js, Express, and Socket.IO** on the backend, and **MongoDB** for data persistence, all orchestrated with Docker Compose."

### [0:25 – 1:25] Core Functionality & Real-Time WebSockets Demo
- **On Screen:** Show **two browser windows side by side** at `http://localhost:3000`.
- **Action 1:** In **Left Window**, click **Sign In** → click **Customer Demo** → **Sign In**. Search for a flight (e.g., `LHR` to `DXB`) and click **Select Seats** on `SP-101`.
- **Action 2:** In **Right Window**, also open `SP-101` (`Select Seats`).
- **Action 3:** In **Left Window**, click seat **`5A`**. Point the cursor at **Right Window** where **`5A` turns orange with a lock icon**.
- **Read Aloud:**
  > "On the Home page, users can search and filter flights by origin, destination, date, and price. I'll sign in as a customer using JWT authentication and open flight SP-101 in two browser windows. Watch what happens when I select seat 5A in the left window: Socket.IO immediately locks seat 5A in the right window with a live lock icon so two users cannot double-book the same seat. Notice the live viewer counter at the top as well."
- **Action 4:** In **Left Window**, fill in the passport number (if needed) and click **Confirm & Pay Now**. Show **My Bookings**, click **Online Check-In**, and then click **Cancel Booking** (or keep it checked in).
- **Read Aloud:**
  > "Once confirmed, the booking is saved in MongoDB, and the passenger can check in online, print an e-ticket, or cancel to release the seat in real time."

### [1:25 – 2:00] Admin CRUD & Live Flight Status Board
- **On Screen:** In **Right Window**, go to **Live Board** (`/live-board`). In **Left Window**, click **Logout** → **Sign In** → **Admin Demo** → **Admin Panel** (`/admin`).
- **Action:** In **Left Window**, change flight `SP-101` status from `Scheduled` to `Boarding` (or change its gate). Show **Right Window** updating immediately!
- **Read Aloud:**
  > "Next, I'll log in as an Admin. The Admin Dashboard provides full CRUD operations to create new flights, delete flights, monitor net revenue, and update flight status or gates. When I change SP-101 to Boarding, the Live Flight Status Board in the right window updates instantaneously over WebSockets without refreshing."

### [2:00 – 2:35] Automated Testing & Static Analysis
- **On Screen:** Switch to your **Terminal** and run:
  ```powershell
  cd backend; npm.cmd run lint; npm.cmd test
  ```
  (And briefly show `cd ..\frontend; npm.cmd run lint; npm.cmd test`.)
- **Read Aloud:**
  > "For quality assurance, I implemented ESLint static code analysis and automated tests. Using Jest, Supertest, and `mongodb-memory-server`, all 11 backend unit and integration tests pass—verifying fare calculations, JWT role-based security, and atomic double-booking prevention. On the frontend, Vitest and React Testing Library verify our UI components."

### [2:35 – 3:00] GitHub Actions CI/CD Pipeline & Conclusion
- **On Screen:** Switch to your browser tab showing `https://github.com/muhammadarslanchaudhry-mac/skypulse/actions` (green checkmarks) and `.github/workflows/ci.yml`.
- **Read Aloud:**
  > "Finally, every push to GitHub triggers our automated GitHub Actions CI/CD pipeline, which runs ESLint, backend Jest tests, frontend Vitest tests, the Vite production build, and Docker Compose validation—all passing with green checks. Thank you for watching!"

---

## Part 3: Upload to YouTube & Submit
1. Go to **[studio.youtube.com](https://studio.youtube.com)** → **Create → Upload videos**.
2. Select your recorded MP4 video.
3. Under **Visibility**, choose **Unlisted** (NOT Private, otherwise your lecturer cannot view it!).
4. Copy the YouTube video link, paste it on **Page 1** of [D1_Project_Report.md](file:///C:/Users/Lenovo/.gemini/antigravity/scratch/air-travel-booking-system/docs/D1_Project_Report.md), and export the report as a **PDF** to submit on DLE!
