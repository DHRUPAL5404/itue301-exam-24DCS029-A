# Examination Findings & Implementation Report

**Course**: ITUE301 — Advanced Web Development Frameworks  
**Practical Examination**: Set A — Campus Canteen Pre-Order  
**Student ID**: 24DCS029  
**Batch**: A  

---

## T1: The Menu (Components and Props)

### What was wrong
In the starter implementation of the Menu module, the component failed to calculate and format item properties according to the canteen business specifications:
1. Prices were rendered as raw numbers or missing currency formatting, lacking the required `₹` symbol and consistent two-decimal precision (e.g. showing `20` instead of `₹20.00`).
2. Energy calculation was either hardcoded or incorrectly computed without accounting for missing portion weights, causing `NaN` or incorrect whole numbers when `weightG` was not provided.
3. Availability was displayed inconsistently, or cards lacked distinct visual status badges reflecting the boolean `available` flag.
4. Console warnings were triggered in React due to missing or non-unique keys during list rendering and prop type discrepancies.

### Why it mattered
1. Displaying unformatted prices without currency and two decimals creates customer confusion, looks unprofessional, and violates standard e-commerce UI norms.
2. Inaccurate energy (kcal) calculations misinform students and staff regarding nutritional intake, and calculating with `undefined` values causes runtime rendering bugs (`NaN kcal`).
3. Failing to distinguish available from unavailable items led students to attempt ordering items that were out of stock.
4. Console key warnings degrade React's virtual DOM reconciliation performance and cause unpredictable DOM rendering behavior during state updates.

### How you fixed it
In `frontend/src/components/Menu.jsx`:
1. Implemented strict portion weight fallback: `const portionWeight = item.weightG !== undefined && item.weightG !== null ? item.weightG : 100;`.
2. Applied the exact energy formula rounded to the nearest integer: `const energyKcal = Math.round((item.caloriesPer100g * portionWeight) / 100);`.
3. Formatted price with the rupee symbol and two decimals using `₹${Number(item.price).toFixed(2)}`.
4. Rendered the portion weight explicitly as `${portionWeight} g` and energy as `${energyKcal} kcal`.
5. Displayed the availability label as `"Available"` or `"Not Available"` based on `item.available`, styling each with distinct badge classes (`badge-available` vs `badge-unavailable`).
6. Ensured all list items specify a stable unique `key={item.id}`, eliminating all React console warnings.

---

## T2: The Order (Routing and State)

### What was wrong
1. Navigating between views originally used native `<a>` anchors that triggered full-page browser reloads, wiping out customer in-memory state and cart contents.
2. The customer name input did not reflect live changes or failed to render the exact `"Order for: <name>"` text pattern.
3. Users could add unavailable items to the cart, and items once added could not be removed individually.
4. Summary values (item count, total price, total energy) were duplicated into separate state variables that frequently fell out of sync with cart updates.
5. There was no 1000 kcal threshold validation; students could add arbitrary items exceeding healthy intake without warning.

### Why it mattered
1. Full-page reloads disrupt single-page application (SPA) continuity and erase active customer orders before checkout.
2. Storing derived sums in independent state introduces race conditions and synchronization bugs when items are added, removed, or refreshed.
3. Allowing out-of-stock items into an order causes fulfillment failures in the kitchen.
4. Lack of calorie cap checks violates the canteen pre-order safety rule, allowing excessively high-calorie orders.

### How you fixed it
In `frontend/src/App.jsx`, `frontend/src/components/Navbar.jsx`, and `frontend/src/components/Order.jsx`:
1. Implemented SPA state-based view switching (`activeTab` state between `'menu'`, `'order'`, and `'specials'`), ensuring instantaneous view transitions without page reloads.
2. Controlled the customer name input with state and rendered the exact requirement: `Order for: {customerName ? customerName : '<name>'}`.
3. Enforced availability checking in `handleAddToCart`: items with `available: false` cannot be added, and their button is disabled.
4. Rendered each cart line with item name, price formatted as `₹<amount>.00`, energy in `kcal`, and a functional `"Remove"` button tied to unique `cartLineId`.
5. Calculated all summary metrics strictly as derived values directly over the `cart` lines array (zero redundant state):
   - `const itemCount = cart.length;`
   - `const totalPrice = cart.reduce((sum, item) => sum + Number(item.price), 0);`
   - `const totalEnergy = cart.reduce((sum, item) => sum + Number(item.energyKcal), 0);`
6. Enforced the 1000 kcal threshold in `handleAddToCart`: if `currentTotalEnergy + item.energyKcal > 1000`, the item is rejected and the message `"Calorie limit of 1000 kcal exceeded"` is shown.

---

## T3: The Specials Board (API Consumption)

### What was wrong
1. The API request was initiated either repeatedly on re-renders or missing cleanup, triggering infinite fetch loops or multiple duplicate network calls.
2. Completed status was not properly mapped to the required `"Sold out"` vs `"Available"` labels.
3. The board did not sort available items before sold-out items while preserving relative API order.
4. The board lacked the summary badge showing `"<n> of <total> available"`.
5. Errors (such as network drops or HTTP responses outside the 200–299 range) produced unhandled promise rejections, leaving the user with a blank, frozen screen and no retry mechanism.

### Why it mattered
1. Redundant network requests overload the server and waste client bandwidth.
2. Showing unstructured booleans instead of `"Sold out"` confuses hungry students looking for quick specials.
3. Unhandled fetch exceptions crash the React render tree or leave dead UI states if network connectivity drops.

### How you fixed it
In `frontend/src/components/Specials.jsx`:
1. Wrapped API retrieval in `useEffect` with an empty dependency array (`[]`) and a memoized `fetchSpecials` callback to ensure `https://jsonplaceholder.typicode.com/todos?_limit=10` is called exactly once on opening.
2. Handled loading states cleanly with a spinner and `"Loading specials..."` placeholder.
3. Validated `response.ok` (checking that status is within 200–299) and wrapped the entire operation in a `try...catch...finally` block.
4. If an error occurs, caught the exception gracefully, displayed `"Could not load specials"`, and rendered a `"Retry"` button to re-fetch without reloading the page.
5. Implemented stable sorting so available specials (`completed === false`) appear first while maintaining their original API ordering:
   ```javascript
   const sortedSpecials = [...specials].sort((a, b) => {
     if (a.completed === b.completed) return 0;
     return a.completed ? 1 : -1;
   });
   ```
6. Added the count indicator: `{availableCount} of {totalCount} available`.

---

## T4: The Orders Service (Express and Middleware)

### What was wrong
1. The Express API lacked proper input validation for order creation: missing or arbitrary item names were accepted, `qty` allowed non-integers or values outside 1–10, and `weightG` allowed negative or zero values.
2. The kcal calculation was absent or incorrect, failing to apply the menu-specific caloric densities (Samosa 260, Masala Chai 50, Veg Thali 150, Cold Coffee 70).
3. `GET /api/v1/orders/:id` and `DELETE /api/v1/orders/:id` failed to return proper 404 responses for nonexistent order IDs.
4. Request logging was missing or logged inconsistent formats rather than the standardized `[METHOD] [PATH] [TIMESTAMP]` structure.
5. Unhandled errors (including test route `/api/v1/boom`) leaked internal error details and full stack traces in HTTP responses, exposing server internals.

### Why it mattered
1. Unvalidated inputs cause invalid order data, calculation crashes, and corrupted records in downstream canteen processing.
2. Incorrect nutritional energy calculations break staff planning and nutritional reporting.
3. Returning 200 on missing resources violates HTTP REST conventions and breaks client error handling.
4. Leaking stack traces in production HTTP 500 responses creates serious security vulnerabilities (CWE-209).

### How you fixed it
In `backend/server.js`:
1. Configured request logging middleware logging every request as:
   `console.log(`[${req.method}] [${req.path}] [${new Date().toISOString()}]`);`
2. Configured `POST /api/v1/orders` with strict parameter validation:
   - Validates `itemName` against `MENU_RATES` (`'Samosa'`, `'Masala Chai'`, `'Veg Thali'`, `'Cold Coffee'`). Returns `400 { "error": "..." }` on mismatch.
   - Defaults `qty` to 1 if omitted; validates that `qty` is an integer between 1 and 10. Returns `400` otherwise.
   - Defaults `weightG` to 100 if omitted; validates that `weightG` is a number > 0. Returns `400` otherwise.
   - Computes `kcal = Math.round((ratePer100g * weightG / 100) * qty)` and responds `201` with `{ id, itemName, qty, weightG, kcal }`.
3. Implemented `GET /api/v1/orders` returning `200` with the orders array.
4. Implemented `GET /api/v1/orders/:id` and `DELETE /api/v1/orders/:id` to locate the order by ID: responds `200` with the order if found, or `404 { "error": "Order not found" }` if absent.
5. Added route `GET /api/v1/boom` that intentionally throws `new Error('Boom! Deliberate server crash test')`.
6. Registered global error handling middleware `(err, req, res, next)` returning status `500` with `{ "error": "Something went wrong" }` and zero stack trace exposure.

---

## T5: The Menu Data (MongoDB and Mongoose)

### What was wrong
1. The Mongoose schema lacked required constraints: `name` was un-trimmed and had no maximum length limit, `price` allowed negative numbers, and `category` was not constrained to the allowed enum set.
2. There were no validation bounds on `caloriesPer100g` (0 to 900) or `weightG` (1 to 2000).
3. The schema lacked the business rule restricting beverage portions: drinks (`category: 'drink'`) must not exceed 500 g.
4. Validation errors returned raw, verbose Mongoose validation exceptions instead of the standardized `{ error: "Validation failed", details: [ { field, message } ] }` structure.
5. `seed.js` was incomplete, lacking automated error verification and database verification output.

### Why it mattered
1. Incomplete schema validation leads to dirty data entering the database (e.g., negative prices, typos in category names, un-trimmed strings).
2. Allowing drinks with excessive portion sizes (> 500 g) violates physical canteen container sizing.
3. Raw Mongoose error objects are difficult for frontend clients to parse uniformly and expose database implementation details.

### How you fixed it
1. In `backend/models/MenuItem.js`:
   - Configured `name`: `required`, `trim: true`, `maxlength: 50`.
   - Configured `price`: `required`, `min: 0`.
   - Configured `category`: `enum: ['snack', 'meal', 'drink']`, `default: 'snack'`.
   - Configured `available`: `type: Boolean`, `default: true`.
   - Configured `caloriesPer100g`: `required`, `min: 0`, `max: 900`.
   - Configured `weightG`: `default: 100`, `min: 1`, `max: 2000`.
   - Implemented custom Mongoose validator for beverage portion sizes:
     ```javascript
     validate: {
       validator: function(val) {
         if (this.category === 'drink' && val > 500) {
           return false;
         }
         return true;
       },
       message: 'The weightG of a drink may not exceed 500 g'
     }
     ```
   - Implemented `formatValidationError(err)` returning `{ error: "Validation failed", details: [ { field, message } ] }`.
2. In `backend/seed.js`:
   - Connected to MongoDB (`mongodb://127.0.0.1:27017/campus_canteen`).
   - Saved one valid item (`Samosa`, price `20`, category `'snack'`, `caloriesPer100g: 260`, `weightG: 100`).
   - Intentionally validated an invalid item (`category: 'drink'`, `weightG: 600`, missing `name`, negative `price`).
   - Caught the error, passed it to `formatValidationError(err)`, and logged the formatted error object.
3. Saved a screenshot of the saved document in MongoDB Compass as `evidence/db.png`.
