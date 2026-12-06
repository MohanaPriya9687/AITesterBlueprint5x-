const form = document.querySelector("#strategy-form");
const input = document.querySelector("#issue-key");
const button = document.querySelector("#submit");
const status = document.querySelector("#status");
const error = document.querySelector("#error");
const result = document.querySelector("#result");
const emptyState = document.querySelector("#empty-state");
const testJira = document.querySelector("#test-jira");
const testLlm = document.querySelector("#test-llm");
const providers = [...document.querySelectorAll('input[name="provider"]')];
const jiraEmail = document.querySelector("#jira-email");
const jiraUrl = document.querySelector("#jira-url");
const jiraToken = document.querySelector("#jira-token");
const groqKey = document.querySelector("#groq-key");

let provider = "groq";

async function request(path, options) {
  const response = await fetch(path, options);
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || `Request failed (HTTP ${response.status}).`);
  return body;
}

request("/api/status")
  .then((data) => {
    status.textContent = `Jira ${data.jiraConfigured ? "ready" : "not configured"} · Groq ${data.groqConfigured ? "ready" : "not configured"} · Ollama ${data.ollamaConfigured ? "ready" : "not configured"}`;
    if (!data.jiraConfigured || (!data.groqConfigured && !data.ollamaConfigured)) status.classList.add("warning");
  })
  .catch(() => {
    status.textContent = "Could not check server configuration.";
    status.classList.add("warning");
  });

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  button.disabled = true;
  button.textContent = "Generating…";
  error.hidden = true;
  result.hidden = true;
  status.textContent = "Fetching the Jira issue and generating the strategy…";
  try {
    const data = await request("/api/test-strategy", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        issueKey: input.value,
        provider,
        credentials: {
          jiraBaseUrl: jiraUrl.value.trim(),
          jiraEmail: jiraEmail.value.trim(),
          jiraToken: jiraToken.value,
          groqApiKey: groqKey.value
        }
      })
    });
    document.querySelector("#issue-title").textContent = `${data.issue.key} · ${data.issue.summary}`;
    document.querySelector("#strategy").textContent = data.strategy;
    emptyState.hidden = true;
    result.hidden = false;
    status.textContent = "Strategy ready for QA review.";
  } catch (failure) {
    error.textContent = failure.message;
    error.hidden = false;
    status.textContent = "Strategy generation failed.";
  } finally {
    button.disabled = false;
    button.textContent = "Generate strategy";
  }
});

providers.forEach((radio) => {
  radio.addEventListener("change", () => {
    provider = radio.value;
    testLlm.textContent = provider === "ollama" ? "Test Ollama" : "Test Groq.com";
  });
});

testJira.addEventListener("click", async () => {
  testJira.disabled = true;
  error.hidden = true;
  try {
    const data = await request("/api/test/jira", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jiraBaseUrl: jiraUrl.value.trim(),
        jiraEmail: jiraEmail.value.trim(),
        jiraToken: jiraToken.value
      })
    });
    status.textContent = data.message;
  } catch (failure) {
    error.textContent = failure.message;
    error.hidden = false;
  } finally {
    testJira.disabled = false;
  }
});

testLlm.addEventListener("click", async () => {
  testLlm.disabled = true;
  error.hidden = true;
  try {
    const data = await request("/api/test/llm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, groqApiKey: groqKey.value })
    });
    status.textContent = data.message;
  } catch (failure) {
    error.textContent = failure.message;
    error.hidden = false;
  } finally {
    testLlm.disabled = false;
  }
});
