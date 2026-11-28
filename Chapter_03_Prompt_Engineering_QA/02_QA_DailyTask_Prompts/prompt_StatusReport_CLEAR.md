### C — Context
Compiling the monthly QA status report for [MONTH, YEAR] across [PROGRAM / P&C MODULE(S)] using exported data from Azure DevOps (ADO), packaged as an executive-ready **Word document (`.docx`) with embedded visual charts**.
- Reporting window: [START DATE] to [END DATE]
- Release / build context: [RELEASE / SPRINT / BUILD INFO — or Not supplied]
- Source data: [PASTE ADO TEST / WI / BUG SUMMARY OR EXPORT HERE]
- Tracked metrics: Regression TCs done, Smoke TCs done, Defects identified, Functional WIs worked by offshore, and items tested by BU.

### L — Limits
- Use only numbers and details present in the supplied ADO data; do not guess or extrapolate.
- Mark any missing count, status, or breakdown as “Not supplied in ADO export.”
- Keep narrative concise and business/risk focused; omit raw ADO dumps and low-level execution logs.
- Do not include credentials, internal URLs, or PII.
- Generate the final deliverable as a downloadable `.docx` file with clean corporate styling and high-resolution charts.

### E — Examples
| Metric | Planned | Done / Executed | Passed / Accepted | Open / Failed / Pending | Completion % | Notes / Gaps |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Regression TCs | 120 | 96 | 90 | 6 | 80.0% | 24 remaining |
| Smoke TCs | 20 | 20 | 19 | 1 | 100.0% | 1 open defect |
| Offshore Functional WIs | 15 | 12 | N/A | 3 | 80.0% | 3 in progress |
| BU Tested Items | 10 | 8 | 7 | 1 | 80.0% | 2 pending UAT |

### A — Action
Generate a formatted **Word document (`.docx`)** containing:
1. **Executive Header & Release Health Summary:** Overall monthly status (On Track / At Risk / Off Track) with 3–4 concise bullets on progress and key risks.
2. **ADO Test & Delivery Metrics Table:** Structured summary table covering Regression TCs, Smoke TCs, Offshore Functional WIs, and BU Tested Items.
3. **Embedded Visual Charts:**
   - **Execution & Delivery Breakdown Chart:** Horizontal stacked bar chart showing Passed/Completed, Failed/Rejected, and Remaining/Pending counts across all 4 metric categories.
   - **Defect Severity Distribution Chart:** Grouped bar chart comparing Closed vs. Open defects across severity levels (Critical/High, Medium, Low).
4. **Defects Identified Summary:** Breakdown of open vs. closed defects, severity/priority (if supplied), and business impact.
5. **Blockers, Dependencies & Next Month Focus:** Key blockers requiring action and top priorities for the upcoming cycle.

### R — Review
Confirm:
- Every figure in the tables and charts matches the supplied ADO data with no invented metrics.
- Missing fields are explicitly labeled “Not supplied in ADO export.”
- Totals and completion percentages are arithmetically accurate and match the chart labels.
- The Word document layout is clean, readable, and ready for QA leads, POs, and BU stakeholders.