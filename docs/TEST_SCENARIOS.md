# TestSphere Test Scenarios & Playwright Automation Reference

## 1. Functional & Negative Test Scenarios by Module

### Module 1: User Authentication
- Valid login (`customer@testsphere.com` / `Customer@123`) redirects to `/dashboard`.
- Invalid username or password returns `401` and displays `[data-testid="login-error"]`.
- Empty credentials validation prevents submission.
- Password masking defaults to `type="password"` and toggles via `[data-testid="toggle-password-visibility"]`.
- 5 consecutive failed logins lock the account for 5 minutes (`423 Locked`).
- Duplicate email registration returns `409 Conflict`.
- Forgot & Reset Password flow generates a simulated reset token (`RST-...`) and updates the password.
- Unauthorized customer accessing `/admin` or `/instructor/bugs` displays `403 — Unauthorized Access`.

### Module 2: Dashboard
- Validate Total Products (`30`), Total Orders (`15+`), Total Customers (`10+`), and Total Revenue.
- Validate Sales Summary bar chart, Order Status counts, and Recent Orders table consistency.

### Module 3: Product Management
- Search existing products (e.g., `Keyboard`, `USB-C+`) and verify autocomplete suggestions.
- Search unavailable products (e.g., `NonExistentXYZ`) and verify empty state + HTTP `200` status code.
- Combine Category, Brand, Min/Max Price filters and verify Pagination (`12` per page across `30` products).
- Verify sorting (`price_asc`, `price_desc`, `rating`, `popularity`).
- Verify out-of-stock product (`TS-ELEC-006` PulseWatch S3 Smartwatch, stock `0`) blocks Add to Cart.

### Module 4: Shopping Cart
- Add single and multiple products; increment (`+`), decrement (`-`), direct input update, and remove item.
- Verify subtotal, 8% tax, shipping (`FREE` >= ₹1,999 else `₹99.00`), and final total.
- Apply valid coupons (`WELCOME10`, `SAVE20`, `FLAT500`) and invalid/expired coupons (`EXPIRED50`, `FAKE50`).
- Verify Checkout button is disabled when cart is empty.

### Module 5 & 6: Checkout & Simulated Payment
- Complete checkout with Credit Card, Debit Card, UPI, and Cash on Delivery.
- Mandatory field validation (Name, Email, Phone, Street, City, State, PIN Code).
- Invalid PIN code (`"12"`), invalid phone (`"ABC-123"`), different billing address.
- Simulated payment failure (card ending `0000`/`0002`, UPI `fail@upi`, or **Simulate Payment Failure** button -> HTTP `402`).
- Expired card & invalid CVV (`000`) rejection.
- Payment cancellation (**Cancel Payment** button) & duplicate order submission prevention (`idempotencyKey` -> HTTP `409`).

### Module 7, 8 & 9: Orders, Profile & Admin
- View order history, open tracking timeline, cancel `Pending`/`Confirmed` order, return `Delivered` order.
- Edit profile, change password, add multiple addresses, delete addresses.
- Admin: Add/edit/delete products, update inventory stock, create categories, update order statuses across all 7 states, toggle coupons.

---

## 2. REST API Testing (Swagger & Playwright `APIRequestContext`)
- Interactive Swagger UI: `/api/docs`
- OpenAPI 3.0 JSON: `/api/openapi.json`
- Key Endpoints:
  - `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`
  - `GET /api/products`, `GET /api/products/:id`, `GET /api/categories`
  - `GET /api/cart`, `POST /api/cart`, `PUT /api/cart/:id`, `DELETE /api/cart/:id`
  - `POST /api/coupons/validate`
  - `POST /api/orders`, `GET /api/orders`, `GET /api/orders/:id`
  - `PUT /api/profile`, `GET /api/defects`, `POST /api/defects`

---

## 3. Non-Functional Test Scenarios
- **Cross-Browser:** Run `playwright-tests` against Chromium, Firefox, and WebKit (`playwright.config.ts`).
- **Responsive Design:** Verify desktop (`1280x720`) and mobile (`Pixel 5` / `375x812`) viewports.
- **Network Failure Handling:** Intercept `**/api/**` with `route.abort()` to verify error alerts and zero crashes.
- **Performance:** Assert key catalog and dashboard routes render within budget.
- **Accessibility:** Verify semantic landmarks (`header`, `nav`, `main`, `footer`), `role="alert"`, and form `<label>` associations.

