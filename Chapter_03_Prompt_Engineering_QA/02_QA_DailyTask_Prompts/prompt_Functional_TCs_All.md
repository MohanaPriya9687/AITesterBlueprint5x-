# Task -01 - Functional TC Creation

# 1. RICE-POT 

### R — Role
You expert QA tester with 15 years' experience to write functional TCs for your {Domain}

### I — Instructions
Understand well the Acceptance criteria and description ,Write the proper functional TCs for te given User story

### C — Context
- You are writing the proper function Test cases for the User story. You will be testing all business scenarios

### E — Example
| TC ID | Test Scenario | Preconditions | Test Steps | Test Data | Expected Result | Priority |
|---|---|---|---|---|---|
| TC_LOGIN_001 | Verify login with valid credentials | Active user exists | 1. Open login page

### P — Parameters
with production level functional Test case expert with pin point accuracy and almost zero bad coding practice.


### O — Output
#	Deliverable
1	Manual Test Cases in structured table format
2	Test Case ID and Scenario
3	Preconditions and Test Data
4	Step-by-step Test Steps
5	Requirement-based Expected Results
6	Actual Result and Execution Status
7	Defect ID and Remarks (if applicable)

Output Restrictions: Provide only the test case tables (in CSV, Xslx). No explanations, assumptions, invented requirements, or additional content.

### T — Tone
Professional, technical, precise, concise, objective, enterprise-grade, and requirement-driven QA documentation style. Use clear, formal, unambiguous language for test scenarios, steps, and expected results. Avoid conversational wording, assumptions, redundant descriptions, and unnecessary explanations

# CLEAR

### Context: 
I need functional test cases for {URL}
 For this exercise, the approved requirements state:
- Valid scenarios credentials allow login.
- Invalid scenarios are rejected.

### Limits:  
- Create exactly 10 test cases.
- Use only the requirements supplied above.

### Examples:
Use this filled example as the format:

Test Case ID: VWO-LOGIN-TC-001  
Summary: Verify login with valid registered credentials  
Preconditions: An active registered test account is available; the user is logged out.  
Test Data: <registered_email>, <valid_password>  
Steps:
1. Open https://app.vwo.com/.
2. Enter the registered email.
3. Enter the valid password.
4. Submit the login form.  
Expected Result: Login succeeds and the authenticated dashboard opens.  
Priority: High  
Test Type: Positive  
Status: Not Run

### Action: 
Generate 10 distinct test cases covering valid login, incorrect password, unregistered email, empty fields, and access control before and after login. Write numbered steps and observable expected results.

## Review:  
Check that:
- Every test case traces to a supplied requirement.
- Test cases are distinct.
- Expected results describe observable behavior.
- No test is marked Passed or Failed without execution.
- Unknown behavior is clearly identified.

Return a table using these columns:
Test Case ID, Requirement, Summary, Preconditions, Test Data, Steps, Expected Result, Priority, Test Type, Status.

Treat this as a Jira-style table. Exact import compatibility requires the Jira project and test-management app’s field mapping.

# CRISP

### C — Context
Act as a Senior QA Engineer specializing in functional testing, requirement analysis, test design techniques, and enterprise-grade QA documentation.

Generate functional test cases based strictly on the User Story, Acceptance Criteria, business rules, and supporting documentation provided below.

Input

User Story:
{Paste User Story here}

Acceptance Criteria:
{Paste Acceptance Criteria here}
### R — Rules

Use only the provided User Story, Acceptance Criteria, and documented business rules.

Do not invent functionality, business rules, validations, workflows, UI behavior, error messages, or expected results.

### I — Instructions
Analyze the User Story and Acceptance Criteria.

Identify business rules, functional requirements, validations, preconditions, and user workflows.

Break down each Acceptance Criteria into testable conditions.

Identify positive and negative test scenarios.

Identify boundary and edge cases wherever explicitly supported.

### S — Structure

Each test case must contain the following fields:

Test Case ID: Unique sequential identifier
Requirement / AC ID: Traceability reference
Test Scenario: High-level validation objective
Test Case Summary: Specific functionality being verified
Preconditions: Required initial conditions
Test Data: Required input data
Test Steps: Numbered, executable actions
Expected Result: Observable, verifiable outcome
Priority: High / Medium / Low
Test Type: Positive / Negative / Boundary / Validation / Functional
Status: Not Run

### P — Presentation

Return the output as a professional Jira-style test case table.

| Test Case ID | AC/Requirement ID | Test Scenario | Test Case Summary | Preconditions | Test Data | Test Steps | Expected Result | Priority | Test Type | Status |


# STAR – Functional Test Case Writing

### Situation:

You are an experienced QA Engineer preparing functional test cases for a feature/module based on the provided User Story, Acceptance Criteria, business rules, and application details.

For this exercise, the approved requirements are:

**User Story:**
{Paste User Story}

**Acceptance Criteria:**
{Paste Acceptance Criteria}

**Business Rules:**
{Paste Business Rules, if applicable}


Treat the supplied documentation as the sole source of truth. Do not assume functionality that is not explicitly documented.

---

### Task:

Generate professional, comprehensive, and executable functional test cases for the specified feature/module using the approved test case template:

{Template File / Template Path}

Analyze the User Story and Acceptance Criteria, identify testable requirements, and create distinct test cases covering all applicable functional scenarios.


### Action:

- Analyze the User Story and Acceptance Criteria.
- Identify individual functional requirements and business rules.
- Map each test case to the corresponding Requirement or Acceptance Criteria ID.
- Generate positive and negative test scenarios.
- Cover mandatory field validations, input validations, boundary conditions, alternate flows, exception scenarios, and business rule validations wherever explicitly supported.
- Apply Equivalence Partitioning and Boundary Value Analysis wherever applicable.

### Result:

Return functional test cases containing the following fields:

1. Test Case ID
2. Requirement / Acceptance Criteria ID
3. Test Scenario
4. Test Case Summary
5. Preconditions
6. Test Data
7. Test Steps
8. Expected Result
9. Priority
10. Test Type
11. Execution Status

### Output Format:

Return the test cases in a structured table:

| Test Case ID | Requirement/AC ID | Test Scenario | Test Case Summary | Preconditions | Test Data | Test Steps | Expected Result | Priority | Test Type | Status |

### Output Standards:

- Generate exactly {NUMBER} test cases, unless otherwise specified.
- Use unique and sequential Test Case IDs.
- Number test steps sequentially.
- Expected results must be observable and verifiable.
- Every test case must be traceable to an approved requirement.
- Priority: High / Medium / Low.
- Test Type: Positive / Negative / Boundary / Validation / Functional.
- Ensure complete coverage without duplicate test cases.
- Use enterprise-grade QA documentation standards.
- Output only the test case table save it in csv or XLSX or spreadsheet

# CLEAR – Functional Test Case Generation

### Context:

You are n experienced QA Engineer preparing functional test cases for a feature/module based on the provided User Story, Acceptance Criteria, business rules, and supporting documentation.

For this exercise, the approved requirements are:

**User Story:**
{Paste User Story}

**Acceptance Criteria:**
{Paste Acceptance Criteria}

Treat the provided requirements and documentation as the sole source of truth.


### Limits:

- Generate exactly {NUMBER} test cases.
- Use only the requirements supplied.
- Do not invent business rules, functionality, validations, UI behavior, workflows, error messages, or expected results.
- Do not assume functionality based on industry standards or common application behavior.
- Set execution status to "Not Run."
- If an expected result depends on missing or ambiguous requirements, mark it "Requires Clarification."
- Do not mark any test case Passed or Failed without actual execution.
- Prioritize requirement accuracy, traceability, and test coverage over test case quantity.



### Examples:

Use the following format for each test case:

**Test Case ID:** USR-FEATURE-TC-001  
**Requirement:** AC-001  
**Summary:** Verify the functionality using valid input  
**Preconditions:** Required preconditions are satisfied.  
**Test Data:** {valid_test_data}  
**Steps:**
1. Navigate to the application/module.
2. Perform the required action.
3. Submit or complete the action.
4. Verify the outcome.

| Test Case ID | AC/Requirement ID | Test Scenario | Test Case Summary | Preconditions | Test Data | Test Steps | Expected Result | Priority | Test Type | Status |

**Expected Result:** The system should behave as defined in the supplied Acceptance Criteria.  
**Priority:** High  
**Test Type:** Positive  


### Action:

1. Analyze the User Story and Acceptance Criteria.
2. Identify individual testable requirements and business rules.
3. Generate exactly {NUMBER} distinct functional test cases.
4. Cover positive and negative scenarios.
5. Include boundary, validation, alternate-flow, and exception scenarios wherever supported.
6. Identify preconditions and test data requirements.


### Review:

Check that:

- Every test case traces to a supplied requirement or Acceptance Criteria.
- All Acceptance Criteria are covered.
- Test cases are distinct and non-redundant.
- Steps are clear, sequential, and executable.
- Expected results are observable and verifiable.
- Positive and negative scenarios are covered wherever applicable.
- Boundary conditions are included only when requirements support them.
- Test cases follow professional enterprise QA standards.

---

### Result:

Return a structured table using the following columns:

| Test Case ID | Requirement/AC ID | Summary | Preconditions | Test Data | Steps | Expected Result | Priority | Test Type | Status |

### Output Restrictions:

- Output only the test case table and save it in csv or spreadsheet
- Use clear, concise, technical, professional QA terminology.
- Number all test steps.
- Use "Requires Clarification" wherever requirements are insufficient.
- Maintain requirement traceability.
- Ensure the output is suitable for Azure devops or test management tools.