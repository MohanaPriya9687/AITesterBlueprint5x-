### Context:

You are building a **Selenium with Java** automation framework from scratch—with assumed business test cases for **adding Liability Coverage and validating the coverage form** in a Property & Casualty (P&C) policy administration application—ready to execute against a target environment:

* Business Scope (Assumed): Underwriting state/rule eligibility, mandatory and boundary form validation (limits, deductibles, effective dates), full-term/pro-rata premium calculation, and binding/billing/audit sync for adding Liability Coverage.
* Starting State: An eligible quote, draft policy, or active policy exists without Liability Coverage attached.
* Automation Stack: Java, Maven (`pom.xml`), Selenium WebDriver (thread-safe `ThreadLocal` driver factory), TestNG (`testng.xml`), externalized JSON test data + data loader, Page Object Model (POM), business/financial assertions, and API/DB verification hooks.
* Business Impact: Prevents underwriting rule bypasses, invalid form submissions, premium/rounding discrepancies, and billing or audit mismatches.
* Application URL, build version, exact DOM locators, rate tables, credentials, and test environment details: Not supplied.

## Role:

Act as a Principal P&C QA Automation Architect with 8+ years of experience building production-ready Selenium with Java frameworks from scratch focused on business risk, rating accuracy, and execution stability.

### Instructions:

Assume high-risk P&C Liability Coverage regression scenarios and generate a **complete, runnable from-scratch Selenium with Java framework** covering:

1. **Project Dependencies (`pom.xml`):** Maven configuration for Java, Selenium WebDriver, TestNG, and JSON parsing.
2. **Framework Core (`ConfigManager`, `DriverFactory`, `JsonDataLoader`, `BasePolicyTest`):** Thread-safe WebDriver setup/teardown, environment/config reader, and externalized test data loader.
3. **Externalized Test Data (`JSON`):** Assumed high-risk regression records with placeholders for test IDs, policy numbers, state codes, limits, deductibles, effective dates, expected validation/block flags, and expected premium deltas.
4. **Page Object Model (`LiabilityCoveragePage.java`):** Business-named actions (`openLiabilityForm`, `fillCoverageForm`, `triggerRating`, `bindCoverage`) and state queries (`hasValidationErrors`, `isBindEnabled`, `getTotalPremium`) using explicit waits and placeholder locators.
5. **Executable Test & Suite Runner (`LiabilityCoverageRegressionTest.java` + `testng.xml`):** Data-driven TestNG tests asserting underwriting blocks, form error checks, `BigDecimal` premium delta accuracy, downstream billing/audit verification hooks, and suite execution XML.

Distinguish assumed/required business rules from unverified system assumptions. Use placeholders for unconfirmed URLs, credentials, locators, and test data. Avoid brittle XPaths, hardcoded data in test methods, and low-level non-business checks.

### Style:

Use concise, factual language with copy-ready XML, JSON, and Java code blocks plus brief setup/execution notes.

### Parameters:

* Produce a complete, runnable skeleton from scratch with assumed P&C Liability Coverage scenarios.
* Keep narrative explanations brief and practical.
* Mark missing environment, locator, or rating table details as “Not supplied.”
* Mark missing attachments, logs, or screenshots as “Not provided".