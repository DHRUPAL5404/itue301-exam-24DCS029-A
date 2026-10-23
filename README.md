# Campus Canteen Pre-Order System

**Course**: ITUE301 — Advanced Web Development Frameworks  
**Examination**: Remedial Practical Examination (Set A)  
**Student ID**: 24DCS029  
**Batch**: A  
**Tech Stack**: React (Vite) + Express.js + MongoDB (Mongoose)

---

## Project Structure

```
.
├── backend/
│   ├── models/
│   │   └── MenuItem.js       # Task 5: Mongoose Schema & formatValidationError
│   ├── package.json          # Backend dependencies
│   ├── seed.js               # Task 5: DB Seeder & Validation test
│   ├── server.js             # Task 4: Express API, middleware & error handling
│   └── test.js               # Automated unit tests for Task 4
├── evidence/
│   └── db.png                # Task 5: Screenshot of saved MongoDB document in Compass
├── frontend/
│   ├── index.html            # Main HTML document
│   ├── package.json          # Frontend dependencies
│   ├── src/
│   │   ├── components/
│   │   │   ├── Menu.jsx      # Task 1: Menu cards, props & energy calculation
│   │   │   ├── Navbar.jsx    # Client-side tab navigation (no reloads)
│   │   │   ├── Order.jsx     # Task 2: Customer name, cart lines, derived sums & calorie limit
│   │   │   └── Specials.jsx  # Task 3: Specials API fetch, stable sort, loading & error retry
│   │   ├── App.css           # Modern, responsive UI design
│   │   ├── App.jsx           # Main App layout & order state management
│   │   ├── index.css         # Design tokens & typography
│   │   └── main.jsx          # React DOM entry
│   └── vite.config.js        # Vite config
├── .gitignore                # Excludes node_modules, .env, dist, logs
├── FINDINGS.md               # Detailed technical findings report for Tasks 1-5
└── README.md                 # Project documentation and run guide
```

---

## Tasks Summary

### Task 1 — The Menu (Components and Props)
- Individual cards show `name`, `category`, price as `₹<amount>.00` (two decimals), portion weight in `g`, energy in `kcal`, and availability status badge (`Available` or `Not Available`).
- Energy calculation: `round(calories per 100 g * portion weight / 100)`. Fallback to `100 g` if `weightG` is absent.
- Clean DOM with no React console warnings.

### Task 2 — The Order (Routing and State)
- Instant SPA tab navigation between Menu, Order, and Specials without full-page reloads.
- Live customer name binding displayed as `Order for: <name>`.
- Availability guard: only available items can be added.
- Dynamic cart lines with item name, formatted price (`₹<amount>.00`), energy in `kcal`, and individual removal.
- Summary metrics (`itemCount`, `totalPrice`, `totalEnergy`) are calculated purely as derived values over cart lines (no redundant state).
- Calorie safeguard: Orders hold at most 1000 kcal. Items that would exceed 1000 kcal are rejected with `"Calorie limit of 1000 kcal exceeded"`.

### Task 3 — The Specials Board (API Consumption)
- Requests `https://jsonplaceholder.typicode.com/todos?_limit=10` exactly once on mount.
- Displays `"Loading specials..."` while fetching.
- Maps `completed: true` to `"Sold out"` and `completed: false` to `"Available"`.
- Stable sorting: available specials are listed first while preserving relative API order.
- Summary counter: displays `"<n> of <total> available"`.
- Resilient error handling: if the network or HTTP status is outside 200–299, displays `"Could not load specials"` and a `"Retry"` button to re-fetch without reloading the page.

### Task 4 — The Orders Service (Express and Middleware)
- Menu calorie dictionary: Samosa (260), Masala Chai (50), Veg Thali (150), Cold Coffee (70).
- `POST /api/v1/orders`: Validates `itemName` against menu items, `qty` (whole number 1 to 10, default 1), `weightG` (number > 0, default 100). Responds `201` with `{ id, itemName, qty, weightG, kcal }`. Invalid requests respond `400 { "error": "..." }`.
- `GET /api/v1/orders`: Responds `200` with the order list.
- `GET /api/v1/orders/:id` and `DELETE /api/v1/orders/:id`: Respond `200` on match, `404 { "error": "Order not found" }` otherwise.
- Logging middleware: Every request logs `[METHOD] [PATH] [TIMESTAMP]`.
- Unhandled error handler: `GET /api/v1/boom` throws deliberately; unhandled error middleware responds `500 { "error": "Something went wrong" }` with no stack trace.

### Task 5 — The Menu Data (MongoDB and Mongoose)
- Mongoose schema with validations:
  - `name`: required, trimmed, max 50 chars.
  - `price`: required, minimum 0.
  - `category`: enum (`snack`, `meal`, `drink`), default `snack`.
  - `available`: boolean, default `true`.
  - `caloriesPer100g`: required, 0 to 900.
  - `weightG`: default 100, 1 to 2000. Custom validator: drinks cannot exceed 500 g.
- `formatValidationError(err)` formats Mongoose errors into `{ error: "Validation failed", details: [ { field, message } ] }`.
- `seed.js` connects to MongoDB, saves one valid document, tests an invalid document, prints the formatted error, and closes the connection.
- Evidence screenshot saved in `evidence/db.png`.

---

## Quickstart & Execution Guide

### 1. Backend Service
```bash
cd backend
npm install
node server.js
```
The server will start on `http://localhost:5000`.

To run automated tests for Task 4:
```bash
node test.js
```

To run the database seed script for Task 5:
```bash
node seed.js
```

### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```
The application will be live on `http://localhost:3000`.
