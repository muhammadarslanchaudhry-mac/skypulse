# LHPK6019 Full-Stack Development — Assessment 2: Project Report
**Project Title:** SkyPulse — Distributed Air Travel Booking System  
**Module Leader:** Zargham Irtza  
**GitHub Repository:** https://github.com/muhammadarslanchaudhry-mac/skypulse  
**Live Frontend URL:** https://skypulse-atbs.vercel.app  
**YouTube Demonstration Video (Unlisted):** `[INSERT YOUR UNLISTED YOUTUBE VIDEO LINK HERE]`  

---

## 1. Requirements (~380 words)

SkyPulse is a distributed full-stack Air Travel Booking System designed for two primary user groups: **Customers (Passengers)** and **Airline Administrators (Staff)**.

Compared to legacy airline portals that rely on static page reloads and delayed inventory updates—often resulting in seat-selection conflicts—SkyPulse provides real-time seat synchronization using WebSockets, role-based security, and instant e-ticket generation.

Functional requirements were prioritized using the **MoSCoW** framework:

| Priority | User Type | Planned Functionality |
| :--- | :--- | :--- |
| **Must Have** | Customer | Register/login (JWT), search/filter flights, interactive cabin seat map, real-time seat locking via WebSockets, create/view/cancel bookings, online check-in. |
| **Must Have** | Admin | Protected admin dashboard, full Flight CRUD (create, update status/gate, delete), view all bookings and net revenue. |
| **Should Have** | Both | Live Airport Departure Board updating automatically via WebSockets; printable E-Ticket/Boarding Pass view. |
| **Could Have** | Customer | Special meal/assistance requests and multi-passenger booking (up to 6 seats). |

---

## 2. Design (~490 words)

### 2.1 Distributed Component Architecture
SkyPulse follows a **distributed 3-tier containerized architecture** orchestrated via `docker-compose.yml`:
1. **Frontend Container (`frontend`)**: React 18 + Tailwind CSS Single Page Application built with Vite and served by Nginx, which reverse-proxies `/api` and `/socket.io` requests to the backend.
2. **Backend Container (`backend`)**: Node.js + Express REST API integrated with Socket.IO for bidirectional WebSocket events.
3. **Database Container (`mongodb`)**: MongoDB 7 persisting `User`, `Flight`, and `Booking` collections on a named Docker volume (`mongo_data`).

```mermaid
flowchart LR
    Client1["Browser Client A (React + Socket.IO)"] -->|HTTP / WS| Nginx["Frontend Container (Nginx :3000)"]
    Client2["Browser Client B (React + Socket.IO)"] -->|HTTP / WS| Nginx
    Nginx -->|/api & /socket.io| Backend["Backend Container (Node.js + Express + Socket.IO :5000)"]
    Backend -->|Mongoose ODM| DB[("MongoDB Container (:27017)")]
```

### 2.2 Data & Code Structures
The backend follows the **Model-View-Controller (MVC)** pattern with separated `routes`, `controllers`, `models`, `middleware`, `sockets`, and `utils` layers.

```mermaid
classDiagram
    class User {
        +ObjectId _id
        +String name
        +String email
        +String password
        +String role
        +comparePassword()
    }
    class Flight {
        +ObjectId _id
        +String flightNumber
        +Object origin
        +Object destination
        +Date departureTime
        +String[] bookedSeats
        +Object price
        +String status
    }
    class Booking {
        +ObjectId _id
        +String bookingReference
        +ObjectId user
        +ObjectId flight
        +Passenger[] passengers
        +Number totalPrice
        +String status
    }
    User "1" --> "0..*" Booking : creates
    Flight "1" --> "0..*" Booking : contains
```

### 2.3 Design Practices (SOLID, DRY, Concurrency)
- **Single Responsibility & Separation of Concerns**: Express app configuration (`src/app.js`) is decoupled from HTTP/WebSocket server startup (`src/server.js`), enabling isolated Supertest integration testing. Real-time seat locking lives exclusively in `src/sockets/socketHandler.js`.
- **DRY (Don't Repeat Yourself)**: Fare calculation (`calculateBookingTotal`) and cabin class resolution (`resolveCabinClass`) are centralized in `src/utils/bookingHelpers.js` rather than duplicated across controllers.
- **Atomic Concurrency Control**: In `bookingController.js`, `Flight.findOneAndUpdate` uses `{ _id: flightId, bookedSeats: { $nin: requestedSeats } }` with `$addToSet` so two concurrent customers cannot double-book the same seat.

---

## 3. Testing (~420 words)

A multi-layered testing strategy was implemented covering **Unit**, **Integration**, **Component**, **System**, and **Usability** testing.

### 3.1 Automated Testing (Unit & Integration)
Backend tests use **Jest**, **Supertest**, and **`mongodb-memory-server`** (an ephemeral in-memory MongoDB instance ensuring deterministic, isolated runs without polluting production data). All **11 backend tests across 2 suites** (`bookingHelpers.test.js` and `api.test.js`) and **2 frontend component test files** (`FlightCard.test.jsx` and `SeatMap.test.jsx` via **Vitest** and **React Testing Library**) passed with zero errors, alongside **ESLint** static analysis.

**Selected Backend Unit Test (`backend/tests/unit/bookingHelpers.test.js`):**
```javascript
test('calculateBookingTotal sums fares across mixed cabin classes', () => {
  const prices = { economy: 300, business: 900, first: 1800 };
  const passengers = [
    { seatNumber: '1A' }, // first: 1800
    { seatNumber: '3B' }, // business: 900
    { seatNumber: '6C' }, // economy: 300
  ];
  expect(calculateBookingTotal(passengers, prices)).toBe(3000);
});
```
This verifies business-logic accuracy for tiered pricing independently of HTTP or database layers.

**Selected Backend Integration Test (`backend/tests/integration/api.test.js`):**
```javascript
const duplicateRes = await request(app)
  .post('/api/bookings')
  .set('Authorization', `Bearer ${customerToken}`)
  .send(payload);
expect(duplicateRes.statusCode).toBe(409);
```
This tests the full Express middleware chain, JWT authentication, Mongoose atomic update, and HTTP `409 Conflict` response when attempting to double-book seat `5A`.

### 3.2 Manual System & Usability Testing
A structured manual test plan verified end-to-end flows across two simultaneous browser windows (confirming live WebSocket seat locking, live gate/status broadcasts, and seat release upon cancellation).

For **Usability Testing**, **[INSERT NUMBER, e.g., 4]** participants completed three think-aloud tasks: (1) searching for a London–Dubai flight, (2) selecting a seat and booking, and (3) checking in on *My Bookings*. All participants provided informed consent, no personal data was recorded, and participants could withdraw at any time in accordance with University ethical guidelines. Based on feedback that cabin pricing tiers were unclear before clicking seats, cabin class labels and per-tier prices were added to the seat map header and passenger summary cards.

---

## 4. DevOps Pipeline (~360 words)

Version control was managed with **Git** and **GitHub**, keeping `node_modules/`, `dist/`, and `.env` excluded via `.gitignore`.

An automated Continuous Integration (CI) pipeline was implemented in `.github/workflows/ci.yml` using **GitHub Actions**, triggered on every `push` and `pull_request` to `main`/`master`. The pipeline enforces static code analysis, automated testing, production bundling, and container validation across three jobs:

```yaml
  backend-ci:
    name: Backend Lint & Tests
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: ./backend
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm install
      - run: npm run lint
      - run: npm run test:coverage
```

1. **`backend-ci`**: Installs dependencies, runs **ESLint** (`eslint:recommended`) for static analysis, and executes Jest unit/integration tests with coverage reporting.
2. **`frontend-ci`**: Runs ESLint (`plugin:react/recommended`, `plugin:react-hooks/recommended`), executes Vitest component tests, and builds the Vite production bundle (`npm run build`).
3. **`docker-validate`**: Runs only after both test jobs succeed (`needs: [backend-ci, frontend-ci]`), validating `docker-compose.yml` syntax (`docker compose config --quiet`).

This automated gate prevents broken builds or lint regressions from reaching the main branch.

---

## 5. Evaluation (~300 words)

### 5.1 Delivered vs. Planned Functionality
All **Must Have** and **Should Have** requirements were delivered: JWT authentication with role-based access (`customer` and `admin`), full CRUD across three MongoDB entities (`User`, `Flight`, `Booking`), real-time WebSocket seat locking and flight-status broadcasting, online check-in, and containerized deployment via Docker Compose.

### 5.2 What Worked Well & Challenges
- **Node.js + Socket.IO + MongoDB** worked seamlessly together: Socket.IO rooms (`flight:<id>`) kept seat-lock broadcasts scoped only to users viewing that specific flight, minimizing unnecessary network traffic.
- **Atomic MongoDB updates** (`$nin` + `$addToSet`) proved highly reliable for preventing race-condition double bookings.
- **Challenge**: Ensuring WebSocket seat locks do not remain orphaned if a user closes their browser tab abruptly. This was resolved by handling Socket.IO's `disconnecting` event in `socketHandler.js` to automatically release all locks owned by the disconnecting `socket.id`.

### 5.3 Usefulness of Techniques & Future Lessons
Automated testing with `mongodb-memory-server` and Supertest saved significant debugging time by catching authorization and validation edge cases early. Separating `app.js` from `server.js` was a key architectural lesson that made integration testing clean and fast. In future projects, adding Redis as a shared Socket.IO adapter would allow horizontal scaling across multiple backend container replicas.
