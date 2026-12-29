# BriefReady — CLARIVO

**BriefReady** converts vague project requests into structured, editable project briefs. It separates confirmed requirements from unclear wording and missing decisions, then creates a deliverables checklist and prioritized client questions.

## Core workflow
1. Paste a project request from a chat or email.
2. Generate a draft brief using Gemini AI (or local demo mode when no API key is configured).
3. Review confirmed requirements and their source quotations.
4. Review unclear wording and missing decisions.
5. Edit the brief and checklist, mark checklist items, and copy the complete brief.

## Run locally
Requires Python 3.10 or newer.

```bash
python -m venv .venv
```

Activate the environment:

**Windows PowerShell**
```powershell
.venv\Scripts\Activate.ps1
```

**macOS/Linux**
```bash
source .venv/bin/activate
```

Install and run:
```bash
pip install -r requirements.txt
python app.py
```

Open http://127.0.0.1:5000

## Enable Gemini AI
1. Create an API key in Google AI Studio: https://aistudio.google.com/app/apikey
2. Copy `.env.example` to a new file named `.env`.
3. Set `GEMINI_API_KEY` to your key.
4. Restart the app.

Never commit `.env` or expose your API key in frontend JavaScript. The `.gitignore` file excludes `.env`.

Without a key, BriefReady runs in **Demo mode**. Demo mode provides a usable local workflow but does not use an AI model. For the hackathon's AI workflow, configure Gemini before deployment.

## Deploy on Render
1. Push this repository to GitHub.
2. Sign in to https://render.com and create a **New Web Service**.
3. Connect the GitHub repository.
4. Render detects `render.yaml`; alternatively set:
   - Build command: `pip install -r requirements.txt`
   - Start command: `gunicorn app:app`
5. Add `GEMINI_API_KEY` under Environment. Keep it secret.
6. Deploy and open the public `onrender.com` URL.
7. Test `/health`, then paste a real sample request and verify the output.

Render free instances may spin down when idle and take time to wake up. Confirm the current hosting plan and availability before relying on it for judging.

## Test checklist
- [ ] Home page opens without sign-in.
- [ ] Sample request loads.
- [ ] Request shorter than 20 characters shows a helpful validation message.
- [ ] Analysis returns all brief sections.
- [ ] Confirmed items include evidence quotations when Gemini mode is enabled.
- [ ] Checklist items can be ticked and edited.
- [ ] Brief title and summary can be edited.
- [ ] Copy full brief works.
- [ ] Start a new brief works.
- [ ] Public URL works in an incognito/private window.
- [ ] API key is configured as a server-side environment variable, not committed to GitHub.

## Technical implementation
- Frontend: HTML, CSS, vanilla JavaScript
- Backend: Python, Flask
- AI: Google Gemini API (server-side request)
- Data exchange: JSON
- Hosting: Render (or another Python-compatible host)
- Source control: GitHub

## Important product limitation
AI output is a draft, not an approved contract or a guarantee of completeness. Users should review the extracted requirements and confirm all open decisions with the client. BriefReady deliberately distinguishes explicit statements from suggestions and questions.
