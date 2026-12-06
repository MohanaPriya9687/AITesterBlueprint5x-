const MISSING = "Insufficient information to determine.";

function bullet(value) {
  return value ? `- ${value}` : `- ${MISSING}`;
}

function tableCell(value) {
  return String(value || MISSING).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

export function createTestPlan(issue) {
  const requirements = [
    ...(issue.description ? [`Jira description: ${issue.description}`] : []),
    ...(issue.acceptanceCriteria || []).map(
      (criterion, index) => `Acceptance criterion ${index + 1}: ${criterion}`
    )
  ].filter(Boolean);
  const scope = requirements.length
    ? requirements.map(bullet).join("\n")
    : bullet(MISSING);
  const testRows = (issue.acceptanceCriteria || []).length
    ? issue.acceptanceCriteria.map((criterion, index) => {
        const id = `TS-${index + 1}`;
        return `| ${id} | ${MISSING} | ${MISSING} | Proposed: verify the documented criterion — ${tableCell(criterion)} | AC-${index + 1} |`;
      })
    : [
        `| TS-1 | ${MISSING} | ${MISSING} | Proposed: verify the documented issue objective — ${tableCell(issue.summary)} | ${tableCell(issue.key)} |`
      ];
  const gaps = requirements.length
    ? "| 1 | Testability | ⚠️ | Confirm expected results, test data, and environments where not specified. |"
    : `| 1 | Requirements | ❌ | ${MISSING} Please provide acceptance criteria and expected results. |`;
  const context = [
    issue.issueType && `Issue type: ${issue.issueType}`,
    issue.status && `Status: ${issue.status}`,
    issue.priority && `Priority: ${issue.priority}`
  ].filter(Boolean);

  return `# Test Plan — ${issue.key}: ${issue.summary || MISSING}

> Status: **DRAFT — pending human review.** Not approved until a QA owner signs off.
> Source: [${issue.key}](${issue.sourceUrl || "#"}) (retrieved from Jira)

## 1. Scope & Objectives
- **In scope:**
${scope}
- **Out of scope:** ${MISSING}
- **Objective:** Evaluate the documented requirements for ${issue.key}; proposed checks are not confirmed product behavior.

## 2. Gaps & Questions for the author
| # | Area | Finding (⚠️/❌) | Question to author |
|---|------|-----------------|--------------------|
${gaps}

## 3. Test Scenarios
| ID | Priority | Type (pos/neg/boundary) | Scenario | Maps to (AC / gap) |
|----|----------|-------------------------|----------|--------------------|
${testRows.join("\n")}

## 4. Test Data & Environment
- **Data:** ${MISSING}
- **Environment / flags:** ${issue.environment || MISSING}
- **Roles / permissions:** ${MISSING}

## 5. Risks & Assumptions
- **Assumptions made:** None; details not in Jira are not inferred.
- **Risks:** ${requirements.length ? "Expected results and test conditions may be incomplete." : MISSING}

## 6. Entry / Exit criteria
- **Entry:** ${MISSING}
- **Exit:** ${MISSING}

## 7. Resource Allocation
${MISSING}

## 8. Timelines, Sprint Details
${MISSING}

---
## HUMAN REVIEW GATE
- **I assumed:** None.
- **I could not confirm:** ${context.length ? context.join("; ") : MISSING}
- **Open questions blocking sign-off:** ${requirements.length ? "Confirm expected results, test data, and environment." : MISSING}
- **Approve, or edit, before I write test cases / automation.**`;
}
