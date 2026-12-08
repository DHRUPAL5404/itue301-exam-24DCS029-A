# SwiftParcel – Courier Booking & Tracking System

**Student:** Dhrupal Godhani  
**Roll Number:** 24DCS029  
**Department:** DCSE  
**Subject:** ITUE301 – Advanced Web Development Frameworks  
**University:** CHARUSAT  
**Examination:** Open-Book Practical Examination – Set A

---

## 1. Project Description

SwiftParcel is a full-stack MERN courier booking and tracking application with role-based access control for **Customers** and **Agents**. Customers can register, log in, calculate live shipping estimates, book parcels from operational hubs, filter their shipments by status, and cancel booked parcels. Agents can manage hub operational availability (with cached hub listings and invalidation) and advance parcels sequentially through delivery stages. Parcel booking emits an asynchronous in-process event to simulate SMS notifications without blocking HTTP responses.

---

## 2. Technologies Used

### Frontend
- React 18 with Vite
- React Router DOM v6
- React Hooks (`useState`, `useEffect`, `useContext`)
- `React.lazy` and `Suspense`
- Fetch API
- Responsive CSS3

### Backend
- Node.js & Express.js
- MongoDB & Mongoose ODM
- JSON Web Tokens (`jsonwebtoken`)
- `bcrypt` password hashing
- `node-cache` in-memory caching
- Node.js `EventEmitter`

---

## 3. Folder Structure

```text
swiftparcel/
├── backend/
│   ├── config/
│   │   ├── cache.js
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── hubController.js
│   │   └── parcelController.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateParcel.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   ├── index.js
│   │   └── parcelRoutes.js
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 4. Prerequisites

- Node.js v18+ (verified on v22.17.0)
- npm v9+
- MongoDB Server (local or MongoDB Atlas)

---

## 5. MongoDB Setup

1. Ensure the local MongoDB service (`mongod`) is running on `127.0.0.1:27017`.
2. Database name used by default: `swiftparcel`.
3. The backend creates three collections (`customers`, `hubs`, `parcels`) and builds a compound index `{ customerId: 1, createdAt: -1 }` on `parcels`.

---

## 6. Environment Variable Setup

Create `.env` in the root folder (or `backend/.env`) from `.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_secure_secret
```

Create `frontend/.env` from `frontend/.env.example`:

```env
VITE_API_URL=http://localhost:5000
```

> **Security Note:** Real `.env` files are listed in `.gitignore` and must never be committed to Git.

---

## 7. Backend Installation & Run Commands

```bash
cd backend
npm install
node server.js
```

Or using npm script:

```bash
npm start
```

---

## 8. Frontend Installation & Run Commands

```bash
cd frontend
npm install
npm run dev
```

To build the production bundle:

```bash
npm run build
```

---

## 9. API Endpoints Table

Base URL: `http://localhost:5000/api/v1`

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/auth/register` | Public | Register customer (`role` forced to `customer`, bcrypt hash) |
| `POST` | `/auth/login` | Public | Authenticate user and return 1h JWT (`id`, `role`) |
| `GET` | `/hubs` | Public | List all courier hubs (`node-cache`, TTL 60s, `X-Cache`) |
| `PATCH` | `/hubs/:id` | Agent only | Toggle `isOperational` and invalidate `hubs:all` cache |
| `POST` | `/parcels` | Customer only | Validate & book parcel, compute charge, emit `parcel-booked` |
| `GET` | `/parcels/my` | Customer only | Get logged-in customer's parcels sorted newest first |
| `GET` | `/parcels` | Agent only | List all parcels for Agent Operations Panel |
| `PATCH` | `/parcels/:id/cancel` | Owner only | Cancel a `booked` parcel (`403` if non-owner, `400` if not `booked`) |
| `PATCH` | `/parcels/:id/status` | Agent only | Advance parcel status one step (`booked → in-transit → out-for-delivery → delivered`) |

### Mapped Database Error Examples

- **ValidationError (`400`):** Submitting `weightKg: 45` (exceeds schema `max: 30`):
  ```json
  {
    "success": false,
    "message": "Weight cannot exceed 30 kg",
    "errors": ["Weight cannot exceed 30 kg"]
  }
  ```
- **CastError (`400`):** Submitting invalid `originHubId: "invalid-object-id"`:
  ```json
  {
    "success": false,
    "message": "Invalid identifier format for _id."
  }
  ```
- **Duplicate Key `11000` (`409`):** Registering an already-existing email:
  ```json
  {
    "success": false,
    "message": "Duplicate value for email. Record already exists."
  }
  ```

---

## 10. Demo Accounts & Seed Instructions

The server automatically seeds hubs and demo accounts if the database is empty. You can also run the seed script manually:

```bash
cd backend
npm run seed
```

### Seeded Hubs (4 total, 1 non-operational)
- `CHARUSAT Changa Hub` (Anand, `388421`) — Operational (`true`)
- `Ahmedabad Central Hub` (Ahmedabad, `380001`) — Operational (`true`)
- `Vadodara Express Hub` (Vadodara, `390001`) — Operational (`true`)
- `Surat Maintenance Hub` (Surat, `395003`) — Operational (`false`)

### Seeded Demo Accounts
| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@swiftparcel.com` | `Customer@123` |
| Agent | `agent@swiftparcel.com` | `Agent@123` |

---

## 11. Richardson Maturity Model Level

SwiftParcel reaches **Richardson Maturity Model Level 2** because it separates domain resources into distinct noun-based URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/parcels/:id/cancel`) and uses standard HTTP verbs (`GET`, `POST`, `PATCH`) with semantically accurate HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses do not embed HATEOAS hypermedia action links.

---

## 12. Frontend Lazy-Loading Bundle Evidence

`AgentPanel` is loaded dynamically using `React.lazy(() => import('./pages/AgentPanel'))` and wrapped in `<Suspense>` in `frontend/src/App.jsx`.

### Measured Vite Production Build (`npm run build`)

| Build Mode | Entry JS Chunk | Lazy Chunk | Total Modules |
| --- | --- | --- | --- |
| **Before Lazy Loading** (eager import) | `index-CBSkcXv1.js` — **184.91 kB** (`58.92 kB` gzip) | None (bundled in main entry) | 43 |
| **After Lazy Loading** (`React.lazy`) | `index-Ogv1TeMH.js` — **181.55 kB** (`58.57 kB` gzip) | `AgentPanel-CJOOmAR-.js` — **4.61 kB** (`1.59 kB` gzip) | 44 |

### How to Capture Slow 3G Network Tab Evidence

1. Start backend (`node server.js`) and frontend (`npm run preview` or `npm run dev` in `frontend/`).
2. Open Chrome DevTools → **Network** tab → select **Slow 3G** throttling and enable **Disable cache**.
3. Open `/` and log in as the agent (`agent@swiftparcel.com`) or load `/my-parcels` first as a customer; observe that `AgentPanel` is **not** downloaded initially.
4. Navigate to `/agent`; observe the fallback `"Loading Agent Operations Panel..."` briefly and confirm the separate `AgentPanel` chunk downloads only when `/agent` is opened.

---

## 13. Hub Cache (`MISS` vs `HIT`) Response-Time Table

### Postman Measurement Commands

1. **First request (`X-Cache: MISS`):** Send `GET http://localhost:5000/api/v1/hubs` in Postman (after server start, after 60s TTL expiry, or right after `PATCH /api/v1/hubs/:id`).
2. **Subsequent requests (`X-Cache: HIT`):** Send `GET http://localhost:5000/api/v1/hubs` three times within 60 seconds and check the `X-Cache` response header and Postman response time (`ms`).

### Postman Response-Time Evidence Table (Complete During Postman Testing)

| Category | Header (`X-Cache`) | Run 1 (ms) | Run 2 (ms) | Run 3 (ms) | Average (ms) |
| --- | --- | --- | --- | --- | --- |
| **First `GET /api/v1/hubs` (after MISS/invalidation)** | `MISS` | _Record in Postman_ | _Record in Postman_ | _Record in Postman_ | _Average_ |
| **Subsequent `GET /api/v1/hubs` (within 60s TTL)** | `HIT` | _Record in Postman_ | _Record in Postman_ | _Record in Postman_ | _Average_ |

*(Automated Node HTTP verification measured `24.89 ms` on cache `MISS` vs `1.49 ms`, `1.45 ms`, and `1.00 ms` — average `1.31 ms` — on consecutive cache `HIT` responses.)*

**Explanation:** Cache `HIT` responses are significantly faster because the hub list is served directly from process RAM via `node-cache` without incurring MongoDB query parsing, network round-trip, or disk/BSON deserialization latency.

---

## 14. Scaling Analysis (3 Backend Instances Behind a Load Balancer)

When SwiftParcel runs as three backend instances behind a load balancer, in-memory `node-cache` and an in-process `EventEmitter` become unreliable because each instance maintains isolated process memory: invalidating `hubs:all` on Instance A leaves stale hub data cached in Instances B and C, and an emitted `parcel-booked` event is lost if the hosting process restarts before its 2-second timer completes. To preserve **stateless service design** across horizontal replicas, replace `node-cache` with a shared distributed cache such as **Redis** (centralized reads and cross-instance key invalidation) and replace `EventEmitter` with a durable message broker such as **RabbitMQ** or **Apache Kafka** (decoupled background consumers with retry guarantees).

---

## 15. Testing Instructions

1. **Backend & Event Verification:**
   - Start MongoDB and run `node server.js` inside `backend/`.
   - Confirm startup logs show MongoDB connection, 4 seeded hubs, and demo accounts.
   - Run requests from Postman for Auth (`register`, `login`, invalid password `401`, invalid token `401`, role check `403`), Hubs (`MISS`, `HIT`, `PATCH` invalidation), Parcels (standard/express charge math, validation `400`, non-operational hub `400`, `403` non-owner cancel, `400` status rule checks).
   - After `POST /api/v1/parcels`, verify the terminal logs `[POST] [/api/v1/parcels] [201]` immediately, followed ~2 seconds later by `[NOTIFY] done`.
2. **Frontend Verification:**
   - Run `npm run dev` inside `frontend/` and open `http://localhost:5173`.
   - Test unauthenticated redirect from `/book` and `/my-parcels` to `/`.
   - Log in as customer → book standard & express parcels → verify derived charge and returned `trackingId` → test status filter dropdown and cancel action on `/my-parcels`.
   - Verify visiting `/agent` as a customer redirects to `/my-parcels`.
   - Log in as agent → visit `/agent` → toggle hub operational status and advance parcel status steps.
