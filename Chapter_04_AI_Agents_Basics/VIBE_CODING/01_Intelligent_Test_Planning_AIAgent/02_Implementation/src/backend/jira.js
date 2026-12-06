import { getConfig } from "./config.js";

export class JiraError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

export function textFromDescription(value) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value.map(textFromDescription).filter(Boolean).join("\n").trim();
  }
  if (!value || typeof value !== "object") return "";
  if (value.type === "text" && typeof value.text === "string") return value.text;
  if (value.type === "hardBreak") return "\n";
  if (Array.isArray(value.content)) {
    const content = value.content.map(textFromDescription).join("");
    return ["paragraph", "heading", "listItem"].includes(value.type)
      ? `${content}\n`
      : content.trim();
  }
  return typeof value.value === "string" ? value.value.trim() : "";
}

function acceptanceCriteria(fields, names = {}) {
  return Object.entries(fields)
    .filter(([key]) => /acceptance criteria/i.test(names[key] || key))
    .map(([, value]) => textFromDescription(value))
    .flatMap((value) => value.split(/\r?\n/))
    .map((value) => value.replace(/^\s*[-*]\s*/, "").trim())
    .filter(Boolean);
}

function apiVersion(jiraUrl) {
  try {
    return new URL(jiraUrl).hostname.toLowerCase().endsWith(".atlassian.net") ? "3" : "2";
  } catch {
    throw new JiraError("The configured Jira base URL is invalid.", 503);
  }
}

async function jiraRequest(config, endpoint) {
  if (!config.jiraConfigured) {
    throw new JiraError(
      "Jira is not configured. Add JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN (or JIRA_TOKEN) to the parent .env file.",
      503
    );
  }

  const version = apiVersion(config.jiraUrl);
  const endpointUrl = `${config.jiraUrl}/rest/api/${version}${endpoint}`;
  let response;
  try {
    response = await fetch(endpointUrl, {
      headers: {
        Authorization: `Basic ${Buffer.from(`${config.jiraEmail}:${config.jiraToken}`).toString("base64")}`,
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(15000)
    });
  } catch (error) {
    const timedOut = error.name === "TimeoutError" || error.name === "AbortError";
    throw new JiraError(
      timedOut ? "The Jira request timed out." : "Could not reach Jira. Check the Jira URL and network connection."
    );
  }

  if (response.status === 401) throw new JiraError("Jira authentication failed. Check the configured email and API token.", 401);
  if (response.status === 403) throw new JiraError("The configured Jira account cannot access this issue.", 403);
  if (response.status === 404) throw new JiraError("The Jira issue was not found or is not visible to this account.", 404);
  if (response.status === 429) throw new JiraError("Jira is temporarily rate-limiting requests.", 429);
  if (!response.ok) {
    const status = response.status >= 500 ? 502 : response.status;
    throw new JiraError(status === 502 ? "Jira is temporarily unavailable." : "Jira request failed.", status);
  }

  try {
    return await response.json();
  } catch {
    throw new JiraError("Jira returned an unreadable response.");
  }
}

export function mapJiraIssue(data, jiraUrl) {
  const fields = data.fields || {};
  const names = data.names || {};
  const key = data.key || "";
  return {
    key,
    sourceUrl: `${jiraUrl.replace(/\/+$/, "")}/browse/${encodeURIComponent(key)}`,
    summary: textFromDescription(fields.summary),
    description: textFromDescription(fields.description),
    acceptanceCriteria: acceptanceCriteria(fields, names),
    issueType: textFromDescription(fields.issuetype?.name),
    status: textFromDescription(fields.status?.name),
    priority: textFromDescription(fields.priority?.name),
    labels: Array.isArray(fields.labels) ? fields.labels : [],
    components: Array.isArray(fields.components)
      ? fields.components.map((component) => component.name).filter(Boolean)
      : [],
    environment: textFromDescription(fields.environment)
  };
}

export async function fetchIssue(issueKey) {
  const key = typeof issueKey === "string" ? issueKey.trim().toUpperCase() : "";
  if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(key)) {
    throw new JiraError("Enter a valid Jira issue key, for example PROJ-123.", 400);
  }
  const config = getConfig();
  const endpoint = `/issue/${encodeURIComponent(key)}?fields=*all&expand=names,schema`;
  const data = await jiraRequest(config, endpoint);
  return mapJiraIssue(data, config.jiraUrl);
}

export async function testJiraConnection() {
  const config = getConfig();
  await jiraRequest(config, "/myself");
  return true;
}
