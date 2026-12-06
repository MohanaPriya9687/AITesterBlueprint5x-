import { useEffect, useState } from "react";

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers }
    });
  } catch {
    throw new Error("Cannot reach the local application server. Check that it is running.");
  }
  let data;
  try {
    data = await response.json();
  } catch {
    if (response.ok) throw new Error("The application server returned an invalid response.");
    data = {};
  }
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status}).`);
  return data;
}

function App() {
  const [issueKey, setIssueKey] = useState("");
  const [status, setStatus] = useState(null);
  const [plan, setPlan] = useState("");
  const [source, setSource] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    request("/api/status")
      .then(setStatus)
      .catch((failure) => setError(failure.message));
  }, []);

  async function runAction(action, path, successText) {
    setBusy(action);
    setError("");
    setMessage("");
    try {
      await request(path, { method: "POST" });
      setMessage(successText);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy("");
    }
  }

  async function generatePlan(event) {
    event.preventDefault();
    if (busy) return;
    setBusy("plan");
    setError("");
    setMessage("");
    try {
      const result = await request("/api/test-plan", {
        method: "POST",
        body: JSON.stringify({ issueKey })
      });
      setPlan(result.plan);
      setSource(result.issue.key);
      setSourceUrl(result.issue.sourceUrl);
      setMessage("Draft generated from Jira issue content. Review before sign-off.");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy("");
    }
  }

  function clearPrompt() {
    setIssueKey("");
    setPlan("");
    setSource("");
    setSourceUrl("");
    setMessage("");
    setError("");
  }

  return (
    <main className="app-shell">
      <section className="workspace">
        <section className="panel main-panel">
          <h1>Main page</h1>
          <form onSubmit={generatePlan}>
            <label className="sr-only" htmlFor="issue-key">Jira ticket</label>
            <textarea
              id="issue-key"
              className={plan ? "reply-box reply-box-filled" : "reply-box"}
              value={plan || issueKey}
              onChange={(event) => {
                if (!plan) setIssueKey(event.target.value);
              }}
              placeholder="Reply with Test Plan"
              readOnly={Boolean(plan)}
            />
            <div className="ticket-row">
              <input
                aria-label="Jira issue key"
                className="ticket-input"
                value={issueKey}
                onChange={(event) => setIssueKey(event.target.value)}
                placeholder="Prompt (JIRA Ticket)"
                autoComplete="off"
                disabled={busy === "plan"}
              />
              <button
                className="trash-button"
                type="button"
                aria-label="Clear issue and generated plan"
                title="Clear issue and generated plan"
                disabled={Boolean(busy)}
                onClick={clearPrompt}
              >
                <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
                  <path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" />
                </svg>
              </button>
            </div>
            {plan && (
              <div className="plan-actions">
                <a href={sourceUrl || "#"} target="_blank" rel="noreferrer">Open {source}</a>
                <button type="button" onClick={() => { setPlan(""); setIssueKey(""); setMessage(""); }}>New prompt</button>
              </div>
            )}
            {!plan && (
              <button className="sr-submit" type="submit" disabled={Boolean(busy)}>
                {busy === "plan" ? "Generating…" : "Generate test plan"}
              </button>
            )}
          </form>
          {(error || message) && <div className={error ? "notice error" : "notice success"} role="status">{error || message}</div>}
        </section>

        <section className="panel settings-panel">
          <h1>Settings</h1>
          <section className="settings-box jira-box">
            <h2>JIRA Connection<br />Token, Email, URL</h2>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => runAction("jira", "/api/jira/test", "Jira connection successful.")}
            >
              {busy === "jira" ? "Testing…" : "Test Connection"}
            </button>
            <span className={status?.jiraConfigured ? "status ready" : "status"}>
              {status?.jiraConfigured ? "Configured" : "Not configured"}
            </span>
          </section>

          <section className="settings-box llm-box">
            <h2>LLM Configuration</h2>
            <div className="provider">
              <span>1. Ollama Connection</span>
              <button type="button" disabled={Boolean(busy)} onClick={() => runAction("ollama", "/api/llm/ollama/test", "Ollama connection successful.")}>
                {busy === "ollama" ? "Testing…" : "Test Local LLM"}
              </button>
            </div>
            <div className="provider">
              <span>2. <b>Groq.com</b> (API Key)</span>
              <button type="button" disabled={Boolean(busy)} onClick={() => runAction("groq", "/api/llm/groq/test", "Groq connection successful.")}>
                {busy === "groq" ? "Testing…" : "Test Groq"}
              </button>
            </div>
          </section>
        </section>
      </section>
    </main>
  );
}

export default App;
