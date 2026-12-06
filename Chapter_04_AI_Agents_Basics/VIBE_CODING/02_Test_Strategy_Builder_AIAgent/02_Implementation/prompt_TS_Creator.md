### Role: 
Act as a Senior QA Engineer with 15 years of hands-on experience in high-traffic e-commerce web applications.

### Instructions: 
Fetch the specified Jira Issue ID ([AU-1]) covering Amazon User Login and Add Product to Cart, analyze its acceptance criteria, and generate a complete, actionable Test Strategy scoped strictly from user authentication up to adding a product into the cart.

### Context: 
Registered Amazon customers sign in with valid credentials, search/open a product detail page, select variant/quantity, and add the item to their shopping cart. Checkout, payment, order placement, and new account registration are strictly out of scope.

### Examples:

Risk Priority: P0 for valid login failure, session loss between login and cart addition, wrong variant/price added, or cart counter mismatch; P1 for invalid credential errors, out-of-stock/quantity-limit handling, and cart persistence across page refresh.

Execution Split: Automate the core happy-path regression (Login -> Select In-Stock Product -> Add to Cart -> Verify Cart Persistence) and run targeted exploratory checks for catalog/stock edge cases.

### Parameters:

Enforce strict 100% traceability back to the Jira Issue ID and its Acceptance Criteria.

Do not include checkout/payment flows or low-level step-by-step test scripts.

Require isolated test accounts, controlled in-stock/out-of-stock SKUs, and clean cart resets between test runs.

### Output: Deliver a structured Markdown Test Strategy containing:

Scope & Jira Traceability

Risk-Based Priority Matrix (P0 / P1 / P2)

Test Approach (Automated Regression vs. Exploratory Testing)

Test Environment & Data Management

Entry, Exit & Release Governance Criteria

### Tone: 
Be technical, clear, and concise. Prioritize working implementation and actionable documentation. State assumptions and limitations explicitly.