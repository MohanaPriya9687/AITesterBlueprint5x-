import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const envKeys = ["JIRA_BASE_URL", "JIRA_EMAIL", "JIRA_TOKEN", "GROQ_API_KEY", "GROQ_MODEL", "OLLAMA_BASE_URL", "OLLAMA_MODEL"];
const originalEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
Object.assign(process.env, {
  JIRA_BASE_URL: "https://jira.example.test",
  JIRA_EMAIL: "qa@example.test",
  JIRA_TOKEN: "test-jira-token",
  GROQ_API_KEY: "test-groq-key"
});
delete process.env.GROQ_MODEL;
delete process.env.OLLAMA_BASE_URL;
delete process.env.OLLAMA_MODEL;

const { createTestCases, handleApiRequest, testJiraConnection, testLlmConnection } = await import("../server.js");

test.after(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("AU-1 requirements are fetched and included in a traceable test case prompt", async () => {
  const calls = [];
  const result = await createTestCases({ issueKey: "AU-1" }, async (url, options = {}) => {
    const parsed = new URL(url);
    calls.push({ parsed, options });
    if (parsed.pathname === "/rest/api/3/field") {
      return response([{ id: "customfield_1", name: "Acceptance Criteria" }]);
    }
    if (parsed.pathname === "/rest/api/3/issue/AU-1") {
      return response({
        key: "AU-1",
        fields: {
          summary: "Amazon Web/Mobile: User Login and Add Product to Shopping Cart Flow",
          description: "Registered customers sign in and add a product to the shopping cart.",
          issuetype: { name: "Story" },
          customfield_1: "A valid user can log in. The selected product and quantity appear in the cart."
        }
      });
    }
    if (parsed.pathname === "/openai/v1/chat/completions") {
      const request = JSON.parse(options.body);
      assert.equal(request.model, "openai/gpt-oss-20b");
      assert.match(request.messages[1].content, /A valid user can log in/);
      assert.match(request.messages[1].content, /AC \/ Rule/);
      assert.match(request.messages[1].content, /do not make up validation text/i);
      return response({ choices: [{ message: { content: validDocument("TC001") } }] });
    }
    throw new Error(`Unexpected request ${parsed.pathname}`);
  });

  assert.equal(result.issue.key, "AU-1");
  assert.match(result.issue.summary, /User Login/);
  assert.match(result.testCases, /TC-001/);
  assert.equal(result.provider, "groq");
  const jiraIssueRequest = calls.find(({ parsed }) => parsed.pathname === "/rest/api/3/issue/AU-1");
  assert.equal(jiraIssueRequest.options.headers.Authorization, `Basic ${Buffer.from("qa@example.test:test-jira-token").toString("base64")}`);
});

test("invalid issue keys are rejected before contacting Jira", async () => {
  await assert.rejects(
    createTestCases({ issueKey: "AU-1<script>" }, async () => {
      throw new Error("Unexpected upstream request");
    }),
    /Enter a Jira issue key/
  );
});

test("Jira rich-text acceptance criteria are extracted from nested content", async () => {
  const request = await makeRequestCapture(async (url) => {
    const parsed = new URL(url);
    if (parsed.pathname === "/rest/api/3/field") {
      return response([{ id: "customfield_2", name: "Business Rules" }]);
    }
    if (parsed.pathname === "/rest/api/3/issue/AU-2") {
      return response({
        key: "AU-2",
        fields: {
          summary: "Rich text",
          description: {
            type: "doc",
            content: [{ type: "paragraph", content: [{ type: "text", text: "First line" }, { type: "text", text: " second" }] }]
          },
          customfield_2: {
            type: "doc",
            content: [{ type: "paragraph", content: [{ type: "text", text: "The business rule" }] }]
          }
        }
      });
    }
    if (parsed.pathname === "/openai/v1/chat/completions") {
      assert.match(JSON.parse(request.captured.options.body).messages[1].content, /Business Rules: The business rule/);
      assert.match(JSON.parse(request.captured.options.body).messages[1].content, /First line second/);
      return response({ choices: [{ message: { content: validDocument() } }] });
    }
    throw new Error(`Unexpected request ${parsed.pathname}`);
  });
  await createTestCases({ issueKey: "AU-2" }, request.fetchImpl);
});

test("missing Jira configuration is reported without making an upstream request", async () => {
  const original = process.env.JIRA_TOKEN;
  delete process.env.JIRA_TOKEN;
  try {
    await assert.rejects(testJiraConnection(async () => {
      throw new Error("Unexpected upstream request");
    }), /Jira is missing server configuration/);
  } finally {
    process.env.JIRA_TOKEN = original;
  }
});

test("missing Groq configuration is explicit", async () => {
  const original = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try {
    const result = await handleApiRequest("POST", "/api/test-cases", { issueKey: "AU-1" }, async (url) => {
      const path = new URL(url).pathname;
      if (path === "/rest/api/3/field") return response([]);
      if (path === "/rest/api/3/issue/AU-1") return response({ key: "AU-1", fields: { summary: "Story" } });
      throw new Error("Unexpected upstream request");
    });
    assert.equal(result.status, 503);
    assert.match(result.body.error, /GROQ_API_KEY/);
  } finally {
    process.env.GROQ_API_KEY = original;
  }
});

test("Jira authorization failures are surfaced by the connection test", async () => {
  await assert.rejects(
    testJiraConnection(async () => response({}, 403)),
    /Jira authentication failed/
  );
});

test("Groq authentication and rate-limit failures are surfaced", async () => {
  await assert.rejects(
    testLlmConnection("groq", async () => response({}, 401)),
    /Groq authentication failed/
  );
  await assert.rejects(
    testLlmConnection("groq", async () => response({}, 429)),
    /Groq rate limit reached/
  );
});

test("unknown LLM providers are rejected", async () => {
  const result = await handleApiRequest("POST", "/api/test/llm", { provider: "unknown" }, async () => {
    throw new Error("Unexpected upstream request");
  });
  assert.equal(result.status, 400);
  assert.match(result.body.error, /Select Groq or Ollama/);
});

test("status response exposes configuration flags but never credentials", async () => {
  const result = await handleApiRequest("GET", "/api/status");
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { jiraConfigured: true, groqConfigured: true, ollamaConfigured: false });
  assert.equal(JSON.stringify(result.body).includes("test-groq-key"), false);
});

test("frontend branding and configuration are test-case-only", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
  assert.match(html, /<title>Test Case Generator<\/title>/);
  assert.match(html, /<h1 id="page-title">Test Case Generator<\/h1>/);
  assert.match(html, /<span>Test Case Generator<\/span>/);
  assert.match(html, /Jira Connection/);
  assert.doesNotMatch(html, /test strategy|test plan/i);
  assert.match(app, /createTextNode/);
  assert.doesNotMatch(app, /innerHTML/);
});

function response(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

function validDocument(testCaseId = "TC-001") {
  return `# Manual Test Case Specification — AU-1: Test Issue
## 1. Requirement & Test Coverage Summary
## 2. Master Manual Test Cases
| TC ID | Status |
|---|---|
| ${testCaseId} | Not Run |
## 3. Environment & Test Data Prerequisites
## 4. QA Review Gate`;
}

async function makeRequestCapture(fetchImpl) {
  let captured;
  return {
    fetchImpl: async (url, options = {}) => {
      captured = { url, options };
      return fetchImpl(url, options, captured);
    },
    get captured() {
      return captured;
    }
  };
}
