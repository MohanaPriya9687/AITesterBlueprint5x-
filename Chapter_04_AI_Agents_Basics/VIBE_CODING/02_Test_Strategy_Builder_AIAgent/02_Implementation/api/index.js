import { createTestStrategy, testJiraConnection, testLlmConnection } from "../server.js";

function json(response, status, payload) {
  response.status(status).json(payload);
}

export default async function handler(request, response) {
  if (request.method === "GET" && request.url === "/api/status") {
    return json(response, 200, {
      jiraConfigured: Boolean(process.env.JIRA_BASE_URL && process.env.JIRA_EMAIL && process.env.JIRA_TOKEN),
      groqConfigured: Boolean(process.env.GROQ_API_KEY),
      ollamaConfigured: true
    });
  }

  if (request.method === "POST" && request.url === "/api/test/jira") {
    try {
      const credentials = request.body || {};
      return json(response, 200, await testJiraConnection(fetch, credentials));
    } catch (error) {
      return json(response, 502, { error: error.message || "Jira connection test failed." });
    }
  }

  if (request.method === "POST" && request.url === "/api/test/llm") {
    try {
      const body = request.body || {};
      return json(response, 200, await testLlmConnection(body.provider, fetch, body));
    } catch (error) {
      return json(response, 502, { error: error.message || "LLM connection test failed." });
    }
  }

  if (request.method === "POST" && request.url === "/api/test-strategy") {
    try {
      return json(response, 200, await createTestStrategy(request.body || {}));
    } catch (error) {
      return json(response, 502, { error: error.message || "The request failed." });
    }
  }

  return json(response, 404, { error: "Route not found." });
}
