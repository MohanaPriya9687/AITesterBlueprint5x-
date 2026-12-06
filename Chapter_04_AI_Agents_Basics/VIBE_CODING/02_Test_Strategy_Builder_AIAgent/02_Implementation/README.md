# Test Strategy Builder

Run `npm start` in this folder and open http://127.0.0.1:4174. The server reads Jira and Groq credentials from the workspace `.env` four folders above this one. `GROQ_MODEL` is optional; the default is `openai/gpt-oss-20b`.

The app fetches the submitted Jira key before requesting a strategy. Keep credentials server-side and review generated output before use.
