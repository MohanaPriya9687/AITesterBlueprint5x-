# Jira Test Plan

## Run locally

Prerequisites: Node.js 20+ and npm.

From `02_Implementation`:

```powershell
npm install
npm run dev
```

Open http://127.0.0.1:5173. The backend runs on port 3001.

## Configuration

The backend searches parent folders for `.env` and reads credentials only on the server. The project parent `.env` is used; no `config.md` was found. Set:

```dotenv
JIRA_BASE_URL=https://your-company.atlassian.net
JIRA_EMAIL=your-account@example.com
JIRA_TOKEN=your-token
GROQ_API_KEY=your-key
```

`JIRA_API_TOKEN` is also accepted. Never paste credentials into the browser. The optional Groq key is used only by its connection check; generation uses deterministic formatting and does not call an AI model.

## Use

Enter a Jira issue key and choose **Generate test plan**. The app retrieves the issue, then formats the available Jira content using the supplied test-plan template. Proposed scenarios are labeled, missing details are marked **“Insufficient information to determine.”**, and every result remains a draft for human review. Settings offers Jira, local Ollama, and Groq connection checks.

Jira Cloud URLs use REST API v3; other Jira deployments use REST API v2. The Jira account must have permission to view the issue and its fields.

## Verification and limitations

- `npm test` checks template ordering, missing information, proposed scenario labeling, and Jira rich-text extraction.
- `npm run build` checks the React production build.
- Live Jira, Ollama, and Groq checks require the respective service and valid configuration. “Configured” means values exist; it does not mean the connection has been verified.
- Jira credentials are not displayed or logged. Jira retrieval and provider connections require valid credentials and were not live-tested.
- AI-generated interpretation is not enabled. The test plan is deterministic and based solely on retrieved Jira fields.
