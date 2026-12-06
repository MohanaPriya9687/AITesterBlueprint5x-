import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const directory = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(directory, "..", "..", "..", "..", ".env");
const maxBodyBytes = 16 * 1024;
const defaultGroqModel = "openai/gpt-oss-20b";

await loadEnv(envPath);

function loadEnv(path) {
  return readFile(path, "utf8").then((content) => {
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)?\s*$/);
      if (!match || process.env[match[1]] !== undefined) continue;

      let value = (match[2] || "").trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      } else {
        value = value.replace(/\s+#.*$/, "").trim();
      }
      process.env[match[1]] = value;
    }
  }).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
}

function json(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  response.end(JSON.stringify(payload));
}

function issueKey(value) {
  if (typeof value !== "string") return null;
  const key = value.trim().toUpperCase();
  return /^[A-Z][A-Z0-9_]{0,49}-[1-9]\d{0,9}$/.test(key) ? key : null;
}

function jiraConfig(credentials = {}) {
  const baseUrl = credentials.jiraBaseUrl || process.env.JIRA_BASE_URL;
  const email = credentials.jiraEmail || process.env.JIRA_EMAIL;
  const token = credentials.jiraToken || process.env.JIRA_TOKEN;
  if (!baseUrl || !email || !token) {
    throw new Error("Jira is missing server configuration.");
  }
  const base = new URL(baseUrl);
  if (base.protocol !== "https:") throw new Error("JIRA_BASE_URL must use HTTPS.");
  return {
    base: base.toString().replace(/\/+$/, ""),
    authorization: `Basic ${Buffer.from(`${email}:${token}`).toString("base64")}`
  };
}

async function jiraGet(path, config, fetchImpl) {
  const response = await fetchImpl(`${config.base}${path}`, {
    headers: { Accept: "application/json", Authorization: config.authorization },
    signal: AbortSignal.timeout(20000)
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error("Jira authentication failed or access was denied.");
  }
  if (response.status === 404) throw new Error("Jira issue or resource was not found.");
  if (!response.ok) throw new Error(`Jira request failed (HTTP ${response.status}).`);
  return response.json();
}

function text(value) {
  if (typeof value === "string" || typeof value === "number") return String(value).trim();
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join(" ");
  if (value && typeof value === "object") {
    if (typeof value.text === "string") return value.text;
    if (Array.isArray(value.content)) {
      const separator = ["doc", "paragraph", "listItem"].includes(value.type) ? "\n" : "";
      return value.content.map(text).filter(Boolean).join(separator);
    }
  }
  return "";
}

async function getIssue(key, fetchImpl, credentials = {}) {
  const config = jiraConfig(credentials);
  const [fields, issue] = await Promise.all([
    jiraGet("/rest/api/3/field", config, fetchImpl),
    jiraGet(`/rest/api/3/issue/${encodeURIComponent(key)}?fields=*all`, config, fetchImpl)
  ]);
  const names = new Map(fields.map((field) => [field.id, String(field.name || "")]));
  const acceptanceCriteria = Object.entries(issue.fields || {})
    .filter(([id]) => /acceptance criteria|requirements?/i.test(names.get(id) || ""))
    .map(([id, value]) => `${names.get(id)}: ${text(value)}`)
    .filter((entry) => entry.trim().length > entry.indexOf(":") + 1);

  return {
    key: issue.key || key,
    summary: issue.fields?.summary || "",
    description: text(issue.fields?.description),
    acceptanceCriteria
  };
}

function strategyPrompt(issue) {
  return `Create a concise, actionable Markdown test strategy using only the Jira data below.

Issue: ${issue.key} — ${issue.summary || "Insufficient information"}

Scope & Jira Traceability
- Cover only registered-user authentication through adding a product to the cart.
- Trace every test objective to ${issue.key} and its acceptance criteria.
- Checkout, payment, order placement, and account registration are out of scope.

Risk-Based Priority Matrix (P0 / P1 / P2)
- P0: valid login, session continuity, correct variant/price, and cart counter.
- P1: invalid credentials, stock/quantity limits, and cart persistence after refresh.
- P2: lower-risk usability and compatibility checks tied to the issue.

Test Approach (Automated Regression vs. Exploratory Testing)
- Separate core happy-path regression from targeted catalog/stock exploratory checks.
- Do not write low-level step-by-step test scripts.

Test Environment & Data Management
- Require isolated test accounts, controlled in-stock/out-of-stock SKUs, and a clean cart per run.

Entry, Exit & Release Governance Criteria
- State measurable readiness, pass/fail, defect, and QA sign-off criteria.

Use the supplied acceptance criteria only. Clearly label missing details as unknown; do not invent requirements. Keep all strategy items traceable to ${issue.key}.

Jira acceptance criteria:
${issue.acceptanceCriteria.length ? issue.acceptanceCriteria.join("\n") : "Insufficient information to determine."}

Jira description:
${issue.description || "Insufficient information to determine."}`;
}

async function generate(issue, fetchImpl, credentials = {}) {
  const apiKey = credentials.groqApiKey || process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Groq is missing server configuration.");
  const response = await fetchImpl("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || defaultGroqModel,
      temperature: 0,
      messages: [
        { role: "system", content: "You are a senior QA strategy author. Follow scope and traceability requirements exactly." },
        { role: "user", content: strategyPrompt(issue) }
      ]
    }),
    signal: AbortSignal.timeout(60000)
  });
  if (response.status === 401 || response.status === 403) {
    throw new Error("Groq authentication failed. Check GROQ_API_KEY.");
  }
  if (response.status === 429) throw new Error("Groq rate limit reached. Try again shortly.");
  if (response.status === 400) {
    throw new Error(`Groq rejected the request (HTTP 400). Check GROQ_MODEL: ${process.env.GROQ_MODEL || defaultGroqModel}.`);
  }
  if (!response.ok) throw new Error(`Groq could not generate the strategy (HTTP ${response.status}).`);
  const result = await response.json();
  const strategy = result.choices?.[0]?.message?.content;
  if (typeof strategy !== "string" || !strategy.trim()) {
    throw new Error("Groq returned an empty strategy.");
  }
  return strategy.trim();
}

export async function testJiraConnection(fetchImpl = fetch, credentials = {}) {
  const config = jiraConfig(credentials);
  await jiraGet("/rest/api/3/myself", config, fetchImpl);
  return { message: "Jira connection successful." };
}

export async function testLlmConnection(provider, fetchImpl = fetch, credentials = {}) {
  if (provider === "ollama") {
    const base = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
    let url;
    try {
      url = new URL("/api/tags", base);
    } catch {
      throw new Error("OLLAMA_BASE_URL must be a valid HTTP or HTTPS URL.");
    }
    if (!["http:", "https:"].includes(url.protocol)) throw new Error("OLLAMA_BASE_URL must use HTTP or HTTPS.");
    const response = await fetchImpl(url.toString(), { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`Ollama connection failed (HTTP ${response.status}).`);
    return { message: "Ollama connection successful." };
  }
  if (provider !== "groq") throw new Error("Select Groq or Ollama.");
  const apiKey = credentials.groqApiKey || process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Groq is missing server configuration.");
  const response = await fetchImpl("https://api.groq.com/openai/v1/models", {
    headers: { Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(20000)
  });
  if (response.status === 401 || response.status === 403) throw new Error("Groq authentication failed.");
  if (!response.ok) throw new Error(`Groq connection failed (HTTP ${response.status}).`);
  return { message: "Groq connection successful." };
}

async function generateOllama(issue, fetchImpl) {
  const base = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";
  let url;
  try {
    url = new URL("/api/chat", base);
  } catch {
    throw new Error("OLLAMA_BASE_URL must be a valid HTTP or HTTPS URL.");
  }
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("OLLAMA_BASE_URL must use HTTP or HTTPS.");
  const response = await fetchImpl(url.toString(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || "llama3.2",
      stream: false,
      messages: [
        { role: "system", content: "You are a senior QA strategy author. Follow scope and traceability requirements exactly." },
        { role: "user", content: strategyPrompt(issue) }
      ]
    }),
    signal: AbortSignal.timeout(60000)
  });
  if (!response.ok) throw new Error(`Ollama could not generate the strategy (HTTP ${response.status}).`);
  const result = await response.json();
  const strategy = result.message?.content;
  if (typeof strategy !== "string" || !strategy.trim()) throw new Error("Ollama returned an empty strategy.");
  return strategy.trim();
}

export async function createTestStrategy(body, fetchImpl = fetch) {
  const key = issueKey(body?.issueKey);
  if (!key) throw new Error("Enter a Jira issue key, for example AU-1.");
  const credentials = body?.credentials || {};
  const issue = await getIssue(key, fetchImpl, credentials);
  const provider = body?.provider === "ollama" ? "ollama" : "groq";
  const strategy = provider === "ollama"
    ? await generateOllama(issue, fetchImpl)
    : await generate(issue, fetchImpl, credentials);
  return { issue: { key: issue.key, summary: issue.summary }, strategy };
}

async function readJson(request) {
  let body = "";
  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBodyBytes) throw new Error("Request body is too large.");
  }
  try {
    return JSON.parse(body || "{}");
  } catch {
    throw new Error("Request must contain valid JSON.");
  }
}

async function handler(request, response) {
  const pathname = new URL(request.url, "http://localhost").pathname;
  if (request.method === "GET" && pathname === "/api/status") {
    return json(response, 200, {
      jiraConfigured: Boolean(process.env.JIRA_BASE_URL && process.env.JIRA_EMAIL && process.env.JIRA_TOKEN),
      groqConfigured: Boolean(process.env.GROQ_API_KEY),
      ollamaConfigured: true
    });
  }
  if (request.method === "POST" && pathname === "/api/test/jira") {
    try {
      const credentials = await readJson(request);
      return json(response, 200, await testJiraConnection(fetch, {
        jiraBaseUrl: credentials.jiraBaseUrl,
        jiraEmail: credentials.jiraEmail,
        jiraToken: credentials.jiraToken
      }));
    } catch (error) {
      return json(response, 502, { error: error.message || "Jira connection test failed." });
    }
  }
  if (request.method === "POST" && pathname === "/api/test/llm") {
    try {
      const body = await readJson(request);
      return json(response, 200, await testLlmConnection(body.provider, fetch, {
        groqApiKey: body.groqApiKey
      }));
    } catch (error) {
      return json(response, 502, { error: error.message || "LLM connection test failed." });
    }
  }
  if (request.method === "POST" && pathname === "/api/test-strategy") {
    try {
      return json(response, 200, await createTestStrategy(await readJson(request)));
    } catch (error) {
      const message = error.name === "TimeoutError"
        ? "An upstream service timed out. Please try again."
        : error.message || "The request failed.";
      return json(response, 502, { error: message });
    }
  }
  if (request.method === "GET" && ["/", "/index.html", "/app.js", "/styles.css"].includes(pathname)) {
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    const type = file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "text/html";
    try {
      const content = await readFile(resolve(directory, file));
      response.writeHead(200, { "Content-Type": `${type}; charset=utf-8`, "X-Content-Type-Options": "nosniff" });
      return response.end(content);
    } catch {
      return json(response, 404, { error: "Page not found." });
    }
  }
  json(response, 404, { error: "Route not found." });
}

const port = Number(process.env.PORT) || 4174;
if (process.env.NODE_ENV !== "test") {
  createServer((request, response) => void handler(request, response)).listen(port, "127.0.0.1", () => {
    console.log(`Test Strategy Builder running at http://127.0.0.1:${port}`);
  });
}
