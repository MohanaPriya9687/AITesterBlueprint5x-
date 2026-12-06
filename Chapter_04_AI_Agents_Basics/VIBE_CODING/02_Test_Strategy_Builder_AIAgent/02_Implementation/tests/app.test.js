import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const envKeys = ["JIRA_BASE_URL", "JIRA_EMAIL", "JIRA_TOKEN", "GROQ_API_KEY", "GROQ_MODEL"];
const originalEnv = Object.fromEntries(envKeys.map((key) => [key, process.env[key]]));
const originalNodeEnv = process.env.NODE_ENV;
Object.assign(process.env, {
  JIRA_BASE_URL: "https://jira.example.test",
  JIRA_EMAIL: "qa@example.test",
  JIRA_TOKEN: "test-jira",
  GROQ_API_KEY: "test-groq"
});
delete process.env.GROQ_MODEL;
process.env.NODE_ENV = "test";

const { createTestStrategy, testJiraConnection, testLlmConnection } = await import("../server.js");

test.after(() => {
  for (const [key, value] of Object.entries(originalEnv)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = originalNodeEnv;
});

test("submitted AU-1 is fetched and its criteria are included in the Groq request", async () => {
  const calls = [];
  const output = await createTestStrategy({ issueKey: "AU-1" }, async (url, options = {}) => {
    const parsed = new URL(url);
    calls.push({ url: parsed, options });
    if (parsed.pathname === "/rest/api/3/field") {
      return response([{ id: "customfield_1", name: "Acceptance Criteria" }]);
    }
    if (parsed.pathname === "/rest/api/3/issue/AU-1") {
      return response({
        key: "AU-1",
        fields: {
          summary: "Login and add product to cart",
          description: "Customer adds an in-stock item.",
          customfield_1: "Cart shows selected variant."
        }
      });
    }
    if (parsed.pathname === "/openai/v1/chat/completions") {
      return response({ choices: [{ message: { content: "# Strategy for AU-1" } }] });
    }
    throw new Error(`Unexpected request ${parsed.pathname}`);
  });
  assert.equal(output.issue.key, "AU-1");
  assert.match(output.strategy, /AU-1/);
  const groq = calls.find(({ url }) => url.pathname === "/openai/v1/chat/completions");
  const request = JSON.parse(groq.options.body);
  assert.equal(request.model, "openai/gpt-oss-20b");
  assert.match(request.messages[1].content, /Cart shows selected variant/);
});

test("invalid Jira issue keys are rejected before upstream requests", async () => {
  await assert.rejects(
    createTestStrategy({ issueKey: "AU-1<script>" }, async () => {
      throw new Error("Unexpected upstream request");
    }),
    /Enter a Jira issue key/
  );
});

test("missing Jira configuration is reported explicitly", async () => {
  const original = process.env.JIRA_BASE_URL;
  delete process.env.JIRA_BASE_URL;
  try {
    await assert.rejects(
      testJiraConnection(async () => response({ ok: true })),
      /Jira is missing server configuration/
    );
  } finally {
    if (original === undefined) delete process.env.JIRA_BASE_URL;
    else process.env.JIRA_BASE_URL = original;
  }
});

test("missing Groq configuration is reported explicitly", async () => {
  const original = process.env.GROQ_API_KEY;
  delete process.env.GROQ_API_KEY;
  try {
    await assert.rejects(
      testLlmConnection("groq", async () => response({})),
      /Groq is missing server configuration/
    );
  } finally {
    if (original === undefined) delete process.env.GROQ_API_KEY;
    else process.env.GROQ_API_KEY = original;
  }
});

test("Groq authentication failures are reported clearly", async () => {
  await assert.rejects(
    testLlmConnection("groq", async () => response({}, 401)),
    /Groq authentication failed/
  );
});

test("Jira authentication failures are reported clearly", async () => {
  await assert.rejects(
    testJiraConnection(async () => response({}, 403)),
    /Jira authentication failed/
  );
});

test("frontend exposes loading, error, and strategy rendering states", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
  assert.match(html, /Prompt \(JIRA Ticket\)/);
  assert.match(html, /JIRA Connection/);
  assert.match(html, /LLM Configuration/);
  assert.match(html, /id="error"/);
  assert.match(app, /Generating…/);
  assert.match(app, /Strategy ready for QA review/);
});

function response(body, status = 200) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}
