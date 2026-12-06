import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));

function findWorkspaceEnv() {
  let directory = currentDirectory;
  while (true) {
    const candidate = path.join(directory, ".env");
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(directory);
    if (parent === directory) return undefined;
    directory = parent;
  }
}

const envPath = findWorkspaceEnv();
if (envPath) dotenv.config({ path: envPath, quiet: true });

function firstValue(...names) {
  return names.map((name) => process.env[name]?.trim()).find(Boolean) || "";
}

export function getConfig() {
  return {
    jiraUrl: firstValue("JIRA_BASE_URL", "JIRA_URL").replace(/\/+$/, ""),
    jiraEmail: firstValue("JIRA_EMAIL", "JIRA_USER_EMAIL"),
    jiraToken: firstValue("JIRA_API_TOKEN", "JIRA_TOKEN"),
    groqApiKey: firstValue("GROQ_API_KEY"),
    jiraConfigured: Boolean(
      firstValue("JIRA_BASE_URL", "JIRA_URL") &&
        firstValue("JIRA_EMAIL", "JIRA_USER_EMAIL") &&
        firstValue("JIRA_API_TOKEN", "JIRA_TOKEN")
    )
  };
}
