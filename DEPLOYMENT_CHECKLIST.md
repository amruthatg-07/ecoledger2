# EcoLedger deployment checklist

## 1. Render backend

In the existing Render service (`ecoledger2-1`), deploy the updated `backend/` directory. Confirm the service uses `npm install` and `npm start` (or `node server.js`). Configure these environment variables:

- `MONGODB_URI`
- `JWT_SECRET`
- `PLANNER_SIGNUP_CODE`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `GEMINI_API_KEY` (required to enable AI species suggestions)
- `GEMINI_MODEL=gemini-3.8-flash` (optional; this is the default)

Do not put secrets in frontend files or commit `.env`.

## 2. Create the Admin account

Follow `backend/ADMIN_SETUP.md`. Public signup intentionally does not permit admin registration.

## 3. Netlify frontend

Connect the repository/branch and use the settings in `netlify.toml`:

- Build command: `npm run build`
- Publish directory: `dist`

The build copies `public/EcoLedger_Final/` to `dist/EcoLedger_Final/`; the site root opens the backend-connected login page. Trigger a fresh deploy after pushing the ZIP contents to GitHub.

## 4. Verify the role workflow

- Contributor: register/login, submit a test sighting, inspect AI result and personal submission history.
- Admin: login and confirm only pending submissions appear; approve one and reject another with a reason.
- End user / Planner: login and confirm only verified sightings appear in the wildlife explorer and regional planner; confirm there is no leaderboard or moderation control.
- Confirm contributor receives 10 points only after approval and sees rejection reason after rejection.

## 5. Important checks

The code package can be syntax-checked without live credentials, but end-to-end behavior must be tested against your MongoDB, Cloudinary, Gemini and deployed Netlify/Render services. If `GEMINI_API_KEY` is missing, submissions still work, but the admin sees that AI identification was not configured.
