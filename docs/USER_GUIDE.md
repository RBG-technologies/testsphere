# TestSphere Application User & Instructor Guide

## 1. Environment Indicators
Check the color-coded badge next to the **TestSphere** logo in the header:
- **DEV (Orange):** Development build — latest changes, debug request logging, highest density of active defects.
- **QA (Blue):** Quality Assurance build — dedicated QA dataset, regression verification, controlled defects.
- **UAT (Green):** User Acceptance Testing — production-like behavior, restricted admin delete controls, fewer subtle business-rule defects.

---

## 2. Student / QA Tester Workflow
1. **Sign In:** Use `customer@testsphere.com` (`Customer@123`) for shopping workflows or `tester@testsphere.com` (`Tester@123`) to also access the **Defect Tracker** (`/defects`).
2. **Explore & Test Modules:**
   - **Dashboard (`/dashboard`):** Validate KPI counts, revenue, sales breakdown, and recent orders.
   - **Products (`/products`):** Test search, autocomplete suggestions, category/brand/price filters, sorting, pagination, out-of-stock handling, and reviews.
   - **Cart (`/cart`):** Test add/remove/quantity updates, tax, shipping thresholds (`FREE` at ₹1,999+), and coupons (`WELCOME10`, `SAVE20`, `FLAT500`, `FREESHIP`, `EXPIRED50`).
   - **Checkout & Simulated Payment (`/checkout`):** Test mandatory field validation, PIN code/phone formats, same vs. different billing address, delivery tiers, Credit/Debit cards (ending in `0000` or `0002` triggers simulated decline), UPI (`fail@upi` triggers failure), Cash on Delivery, payment cancellation, and duplicate-click prevention.
   - **Orders (`/orders`):** View order history, tracking timeline, cancel unshipped orders, or return delivered orders.
   - **Profile (`/profile`):** Update contact details, change password, add/delete multiple addresses.
   - **Admin (`/admin`):** Sign in as `admin@testsphere.com` (`Admin@123`) to manage products, inventory, categories, customers, orders, and coupons.
3. **Log Defects (`/defects`):**
   - Click **Log New Defect** and fill in Title, Environment, Module, Preconditions, Steps to Reproduce, Expected Result, Actual Result, Severity, Priority, and Screenshot URL.
   - Practice the full **Defect Lifecycle**: `New` -> `Open` -> `Assigned` -> `In Progress` -> `Fixed` -> `Ready for QA` -> `Retest Passed` / `Retest Failed` -> `Closed`.

---

## 3. Hidden Instructor Bug Management Dashboard (`/instructor/bugs`)
Normal users (`customer`, `qa_tester`, `developer`, `admin`) cannot view intentional bug definitions or access `/instructor/bugs` (they receive HTTP `403 Forbidden`).

1. Sign in at `/login` using **`instructor@testsphere.com`** / **`Instructor@123`**.
2. Navigate to **`/instructor/bugs`** (or click **Bug Lab** in the header).
3. From the Instructor Bug Lab you can:
   - Filter all **34 intentional defects** by environment (`DEV`, `QA`, `UAT`) or category (`UI`, `Functional`, `Authentication`, `API`, `Data Validation`).
   - Toggle `DEV`, `QA`, and `UAT` environment assignments per bug.
   - **Enable / Disable** any bug individually.
   - Click **Mark Fixed** (or **Reopen Bug**) to simulate a developer fixing an issue so students can retest it in QA.
   - Click **Restore Default Bugs** (`POST /api/instructor/bugs/reset`) to restore the original bug matrix.
   - Click **Reset Environment Data** (`POST /api/instructor/reset-data`) to wipe test mutations and re-seed 30 products, 5 categories, 10 customer accounts, 15 orders, 5 coupons, and all 34 bugs.

### CLI Reset Commands
You can also reset and re-seed any environment from the terminal:
```bash
npm run seed:dev
npm run seed:qa
npm run seed:uat
npm run seed:all
```

