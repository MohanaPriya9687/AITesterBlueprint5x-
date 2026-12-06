# Test Case Generator

Generate draft, traceable manual test cases from a Jira issue. The local server reads Jira and LLM credentials from the workspace `.env` file; secrets are never sent to or stored in browser storage.

## Run locally

From this directory:

```powershell
npm start
```

Open http://127.0.0.1:4175. The workspace `.env` file must define `JIRA_BASE_URL`, `JIRA_EMAIL`, `JIRA_TOKEN`, and `GROQ_API_KEY`. `GROQ_MODEL` is optional. Ollama can be selected when a local server is available; configure `OLLAMA_BASE_URL` and `OLLAMA_MODEL` if needed.

## Test

```powershell
npm test
```

## Vercel

Set the Jira and Groq variables as Vercel Production environment variables before deployment. This app retrieves issue data read-only and returns a draft for human review; it does not create Jira test issues or update Jira.
