# Gemini integration: changes (27 Dec 2026)

Gemini was already wired up: chat UI -> `POST /api/ai` -> `server.py` -> official `google-genai` SDK (model `gemini-3.8-flash`).
The ZIP had no `.env`, so no API key.

Changed: `server.py` only
- General questions are no longer limited to shared records.
- The assistant now knows the app's real pages.
- Limit of 20 AI requests per minute.
- History sends only complete question/answer pairs.
- Removed an unused status handler.
New: this file.

## Run
1. Extract the whole ZIP (Python 3.10+).
2. Double-click `start.bat`. On first run it creates `.env`: paste your key after `GEMINI_API_KEY=` and save.
3. Verify with `py -3 check_gemini.py` (must print SUCCESS).
4. Use http://localhost:8000. Do not open index.html directly or use VS Code Live Server.

Localhost only: the server rejects other hosts, so static hosting (GitHub Pages, Netlify) will not run the AI.

## Testing
Passed with a local stand-in for Google: both chats, follow-ups, record sharing, missing/invalid key, quota, network, disconnected.
NOT tested: a live Gemini reply (needs your key).
