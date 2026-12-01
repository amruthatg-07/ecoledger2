ECOLEDGER FRONTEND

The production frontend is this static HTML application. `index.html` is the real backend-connected login page. The repository root Vite build copies this folder into `dist/EcoLedger_Final/` for Netlify hosting.

ROLE SEPARATION
- Contributor: `index3.html` — submits sightings, sees personal status/rejection feedback, points and leaderboard.
- End user / Planner: `explore.html` — sees only administrator-approved sightings, media and map. `planner.html` contains regional field planning tools. Neither page includes a leaderboard or moderation controls.
- Admin: `admin.html` — sees the verification queue only, reviews evidence and AI suggestions, and approves or rejects with a mandatory reason.

BACKEND
The frontend calls `https://ecoledger2-1.onrender.com/api`. For local development, update the API constant in the HTML pages to your local backend URL or use a development proxy. Use HTTPS (or localhost) for microphone and GPS permissions.

AI
When `GEMINI_API_KEY` is configured on the backend, new submissions are checked with Gemini using attached photo/audio/sketch evidence and notes. The suggestion and confidence are stored for Admin review. AI never approves or rejects a sighting. If the key is absent or AI is unavailable, the sighting is still submitted as pending and the Admin is told that AI was unavailable. Authenticity warnings are advisory and are not proof that media is genuine or synthetic.

IMPORTANT
- Admin accounts cannot be created through public signup. Promote a trusted account to role `admin` directly in MongoDB; see `backend/ADMIN_SETUP.md`.
- End users only receive verified sightings from the API. Admin queue endpoints and moderation actions enforce the Admin role server-side.
- Regional field plans and checklist remain browser-local in localStorage.
