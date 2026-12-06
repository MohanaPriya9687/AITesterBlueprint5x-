const form = document.querySelector("#generator-form");
const issueInput = document.querySelector("#issue-key");
const generateButton = document.querySelector("#generate-button");
const errorMessage = document.querySelector("#error-message");
const emptyState = document.querySelector("#empty-state");
const results = document.querySelector("#results");
const outputState = document.querySelector("#output-state");
const readyBadge = document.querySelector("#ready-badge");
const readyText = document.querySelector("#ready-text");
const settingsBadge = document.querySelector("#settings-badge");
const jiraState = document.querySelector("#jira-state");
const groqIndicator = document.querySelector("#groq-indicator");
const ollamaIndicator = document.querySelector("#ollama-indicator");
const modelName = document.querySelector("#model-name");
const testJiraButton = document.querySelector("#test-jira-button");
const testLlmButton = document.querySelector("#test-llm-button");
const providerInputs = [...document.querySelectorAll('input[name="provider"]')];
const providerLabel = document.querySelector("#provider-label");

let configuration = { jiraConfigured: false, groqConfigured: false, ollamaConfigured: false };

async function request(path, options = {}) {
  const response = await fetch(path, options);
  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error(`The server returned an invalid response (HTTP ${response.status}).`);
  }
  if (!response.ok) throw new Error(body.error || `Request failed (HTTP ${response.status}).`);
  return body;
}

function selectedProvider() {
  return providerInputs.find((radio) => radio.checked)?.value || "groq";
}

function updateProviderLabel() {
  const provider = selectedProvider();
  providerLabel.textContent = `Provider: ${provider === "ollama" ? "Ollama" : "Groq"}`;
  testLlmButton.lastChild.textContent = `Test ${provider === "ollama" ? "Ollama" : "Groq"} Connection`;
  modelName.textContent = provider === "ollama" ? "OLLAMA_MODEL / llama3.2" : "GROQ_MODEL / default";
}

function setConfigurationState(data) {
  configuration = data;
  const ready = data.jiraConfigured && (data.groqConfigured || data.ollamaConfigured);
  readyBadge.classList.toggle("warning", !ready);
  settingsBadge.classList.toggle("warning", !ready);
  readyText.textContent = ready ? "Ready" : "Setup needed";
  settingsBadge.textContent = ready ? "Ready" : "Setup needed";
  jiraState.textContent = data.jiraConfigured ? "Configured" : "Not configured";
  jiraState.className = `connection-state ${data.jiraConfigured ? "online" : "offline"}`;
  setIndicator(groqIndicator, data.groqConfigured);
  setIndicator(ollamaIndicator, data.ollamaConfigured);
  if (!data.jiraConfigured) {
    jiraState.title = "Set JIRA_BASE_URL, JIRA_EMAIL, and JIRA_TOKEN in the environment.";
  }
}

function setIndicator(element, connected) {
  element.classList.toggle("online", connected);
  element.classList.toggle("offline", !connected);
  element.setAttribute("aria-label", connected ? "Configured" : "Not configured");
}

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function splitTableRow(line) {
  return line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((cell) => cell.trim());
}

function appendInline(parent, text) {
  const tokenPattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|<br\s*\/?>)/gi;
  let previousIndex = 0;
  for (const match of text.matchAll(tokenPattern)) {
    if (match.index > previousIndex) parent.append(document.createTextNode(text.slice(previousIndex, match.index)));
    const token = match[0];
    if (/^<br/i.test(token)) {
      parent.append(document.createElement("br"));
    } else {
      const element = document.createElement(token.startsWith("`") ? "code" : token.startsWith("**") ? "strong" : "em");
      const markerLength = token.startsWith("**") ? 2 : 1;
      element.textContent = token.slice(markerLength, token.length - markerLength);
      parent.append(element);
    }
    previousIndex = match.index + token.length;
  }
  if (previousIndex < text.length) parent.append(document.createTextNode(text.slice(previousIndex)));
}

function renderMarkdown(markdown, root) {
  const lines = markdown.replace(/\r/g, "").split("\n");
  root.replaceChildren();

  for (let index = 0; index < lines.length;) {
    const line = lines[index].trim();
    if (!line) {
      index += 1;
      continue;
    }
    if (/^---+$/.test(line)) {
      root.append(document.createElement("hr"));
      index += 1;
      continue;
    }
    if (line.startsWith("|") && index + 1 < lines.length && /^\s*\|?[\s:|-]+\|?\s*$/.test(lines[index + 1])) {
      const header = splitTableRow(line);
      const table = document.createElement("table");
      const tableWrap = document.createElement("div");
      const head = document.createElement("thead");
      const headerRow = document.createElement("tr");
      header.forEach((value) => {
        const cell = document.createElement("th");
        appendInline(cell, value);
        headerRow.append(cell);
      });
      head.append(headerRow);
      table.append(head);
      const body = document.createElement("tbody");
      index += 2;
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        const row = document.createElement("tr");
        splitTableRow(lines[index]).forEach((value) => {
          const cell = document.createElement("td");
          appendInline(cell, value);
          row.append(cell);
        });
        body.append(row);
        index += 1;
      }
      table.append(body);
      tableWrap.className = "table-wrap";
      tableWrap.append(table);
      root.append(tableWrap);
      continue;
    }
    const heading = line.match(/^(#{1,4})\s+(.+)$/);
    if (heading) {
      const element = document.createElement(`h${Math.min(heading[1].length + 1, 4)}`);
      appendInline(element, heading[2]);
      root.append(element);
      index += 1;
      continue;
    }
    if (line.startsWith(">")) {
      const quote = document.createElement("blockquote");
      appendInline(quote, line.replace(/^>\s?/, ""));
      root.append(quote);
      index += 1;
      continue;
    }
    if (/^\d+[.)]\s+/.test(line)) {
      const list = document.createElement("ol");
      while (index < lines.length && /^\s*\d+[.)]\s+/.test(lines[index])) {
        const item = document.createElement("li");
        appendInline(item, lines[index].replace(/^\s*\d+[.)]\s+/, "").trim());
        list.append(item);
        index += 1;
      }
      root.append(list);
      continue;
    }
    if (/^[-*]\s+/.test(line)) {
      const list = document.createElement("ul");
      while (index < lines.length && /^\s*[-*]\s+/.test(lines[index])) {
        const item = document.createElement("li");
        appendInline(item, lines[index].replace(/^\s*[-*]\s+/, "").trim());
        list.append(item);
        index += 1;
      }
      root.append(list);
      continue;
    }
    const paragraph = document.createElement("p");
    appendInline(paragraph, line);
    root.append(paragraph);
    index += 1;
  }
}

async function loadConfiguration() {
  try {
    const data = await request("/api/status");
    setConfigurationState(data);
  } catch {
    setConfigurationState({ jiraConfigured: false, groqConfigured: false, ollamaConfigured: false });
    readyText.textContent = "Server unavailable";
    settingsBadge.textContent = "Unavailable";
  }
  updateProviderLabel();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearError();
  generateButton.disabled = true;
  generateButton.setAttribute("aria-busy", "true");
  outputState.textContent = "Retrieving Jira requirements…";
  try {
    const data = await request("/api/test-cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueKey: issueInput.value, provider: selectedProvider() })
    });
    renderMarkdown(data.testCases, results);
    results.hidden = false;
    emptyState.hidden = true;
    outputState.textContent = `${data.issue.key} · Draft for QA review`;
  } catch (error) {
    outputState.textContent = "Generation was not completed";
    showError(error.message);
  } finally {
    generateButton.disabled = false;
    generateButton.removeAttribute("aria-busy");
  }
});

providerInputs.forEach((radio) => radio.addEventListener("change", updateProviderLabel));

testJiraButton.addEventListener("click", async () => {
  testJiraButton.disabled = true;
  const oldText = testJiraButton.lastChild.textContent;
  testJiraButton.lastChild.textContent = "Checking Jira…";
  clearError();
  try {
    const data = await request("/api/test/jira", { method: "POST" });
    jiraState.textContent = "Connected";
    jiraState.className = "connection-state online";
    outputState.textContent = data.message;
  } catch (error) {
    jiraState.textContent = "Connection failed";
    jiraState.className = "connection-state offline";
    showError(error.message);
  } finally {
    testJiraButton.lastChild.textContent = oldText;
    testJiraButton.disabled = false;
  }
});

testLlmButton.addEventListener("click", async () => {
  testLlmButton.disabled = true;
  const oldText = testLlmButton.lastChild.textContent;
  testLlmButton.lastChild.textContent = "Checking provider…";
  clearError();
  try {
    const data = await request("/api/test/llm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider: selectedProvider() })
    });
    outputState.textContent = data.message;
  } catch (error) {
    showError(error.message);
  } finally {
    testLlmButton.lastChild.textContent = oldText;
    testLlmButton.disabled = false;
  }
});

loadConfiguration();
