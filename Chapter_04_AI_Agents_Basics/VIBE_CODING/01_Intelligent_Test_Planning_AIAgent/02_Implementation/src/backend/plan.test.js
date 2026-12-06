import test from "node:test";
import assert from "node:assert/strict";
import { createTestPlan } from "./plan.js";
import { mapJiraIssue, textFromDescription } from "./jira.js";

test("creates the supplied sections in order and marks missing details", () => {
  const plan = createTestPlan({
    key: "QA-123",
    summary: "Password reset",
    description: "Users can request a password reset.",
    acceptanceCriteria: ["A reset link is sent to the registered address."],
    issueType: "Story",
    status: "Open",
    priority: "High"
  });
  const sections = [
    "1. Scope & Objectives", "2. Gaps & Questions for the author",
    "3. Test Scenarios", "4. Test Data & Environment",
    "5. Risks & Assumptions", "6. Entry / Exit criteria",
    "7. Resource Allocation", "8. Timelines, Sprint Details",
    "HUMAN REVIEW GATE"
  ];
  const positions = sections.map((section) => plan.indexOf(section));
  assert.ok(positions.every((position) => position >= 0));
  assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  assert.match(plan, /Proposed: verify the documented criterion/);
  assert.match(plan, /Insufficient information to determine\./);
  assert.match(plan, /\| TS-1 \| Insufficient information to determine\. \| Insufficient information to determine\./);
  assert.match(plan, /\[QA-123\]/);
});

test("supports missing acceptance criteria without inventing requirements", () => {
  const plan = createTestPlan({ key: "QA-1", summary: "Example", acceptanceCriteria: [] });
  assert.match(plan, /Insufficient information to determine\./);
  assert.match(plan, /Proposed: verify the documented issue objective/);
});

test("extracts readable text from Jira rich-text descriptions", () => {
  assert.equal(
    textFromDescription({
      type: "doc",
      content: [{ type: "paragraph", content: [{ type: "text", text: "Reset password" }] }]
    }),
    "Reset password"
  );
});

test("maps named acceptance criteria and Jira source fields", () => {
  const issue = mapJiraIssue(
    {
      key: "QA-123",
      names: { customfield_10001: "Acceptance criteria" },
      fields: {
        summary: "Password reset",
        description: {
          type: "doc",
          content: [{ type: "paragraph", content: [{ type: "text", text: "Allow password recovery." }] }]
        },
        customfield_10001: {
          type: "doc",
          content: [{ type: "paragraph", content: [{ type: "text", text: "A reset link is sent." }] }]
        }
      }
    },
    "https://jira.example"
  );
  assert.equal(issue.description, "Allow password recovery.");
  assert.deepEqual(issue.acceptanceCriteria, ["A reset link is sent."]);
  assert.equal(issue.sourceUrl, "https://jira.example/browse/QA-123");
});
