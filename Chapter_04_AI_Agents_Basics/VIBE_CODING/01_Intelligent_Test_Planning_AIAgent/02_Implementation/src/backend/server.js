import express from "express";
import { getConfig } from "./config.js";
import { fetchIssue, JiraError, testJiraConnection } from "./jira.js";
import { createTestPlan } from "./plan.js";

const app = express();
const port = Number(process.env.PORT) || 3001;

app.use(express.json({ limit: "16kb" }));

app.get("/api/status", (_request, response) => {
  const config = getConfig();
  response.json({
    jiraConfigured: config.jiraConfigured,
    groqConfigured: Boolean(config.groqApiKey)
  });
});

app.post("/api/jira/test", async (_request, response) => {
  try {
    await testJiraConnection();
    response.json({ connected: true });
  } catch (error) {
    response.status(error.status || 502).json({ error: error.message });
  }
});

app.post("/api/llm/ollama/test", async (_request, response) => {
  try {
    const result = await fetch("http://127.0.0.1:11434/api/tags", {
      signal: AbortSignal.timeout(4000)
    });
    if (!result.ok) return response.status(502).json({ error: `Ollama returned an error (${result.status}).` });
    response.json({ connected: true });
  } catch {
    response.status(502).json({ error: "Could not connect to Ollama at localhost:11434." });
  }
});

app.post("/api/llm/groq/test", async (_request, response) => {
  const { groqApiKey } = getConfig();
  if (!groqApiKey) return response.status(503).json({ error: "Groq is not configured. Add GROQ_API_KEY to the workspace .env file." });
  try {
    const result = await fetch("https://api.groq.com/openai/v1/models", {
      headers: { Authorization: `Bearer ${groqApiKey}` },
      signal: AbortSignal.timeout(8000)
    });
    if (result.status === 401) return response.status(401).json({ error: "Groq authentication failed. Check GROQ_API_KEY." });
    if (!result.ok) return response.status(502).json({ error: `Groq returned an error (${result.status}).` });
    response.json({ connected: true });
  } catch {
    response.status(502).json({ error: "Could not reach Groq. Check the network connection." });
  }
});

app.post("/api/test-plan", async (request, response) => {
  const issueKey = typeof request.body?.issueKey === "string" ? request.body.issueKey.trim() : "";
  if (!/^[A-Z][A-Z0-9_]*-\d+$/i.test(issueKey)) {
    return response.status(400).json({ error: "Enter a valid Jira issue key, for example PROJ-123." });
  }
  try {
    const issue = await fetchIssue(issueKey.toUpperCase());
    response.json({ issue, plan: createTestPlan(issue) });
  } catch (error) {
    const status = error instanceof JiraError ? error.status : 502;
    response.status(status).json({ error: error.message || "Test plan generation failed." });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Backend ready at http://127.0.0.1:${port}`);
});
