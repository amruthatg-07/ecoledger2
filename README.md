# EcoLedger — Wildlife Observation and Verification Platform

EcoLedger lets contributors submit wildlife observations and evidence, gives administrators an evidence-review-only workspace, and lets end users explore approved sightings and plan regional field work.

## Role permissions

- **Contributor:** create sightings; attach photo/audio/sketch; receive an AI species suggestion when configured; track pending/verified/rejected submissions and rejection reasons; view points and leaderboard.
- **Admin:** access only the review queue; inspect submitted evidence and AI advisory output; approve or reject pending sightings. Rejection requires a reason. Admin approval awards 10 contributor points.
- **End user / Planner:** browse verified sightings only, including available media and mapped coordinates; use regional field planning tools. No leaderboard and no moderation actions.

The backend enforces these roles. Hiding a button in the frontend is not the security boundary.

## Repository structure

- `backend/` — Express API, MongoDB models, Cloudinary uploads, Gemini species identification.
- `EcoLedger_Final/` — role-based production HTML frontend.
- `public/EcoLedger_Final/` — build-time copy used by Vite/Netlify so the static frontend is present in `dist/`.
- `src/` — retained React prototype source; the production entry redirects to the role-based HTML application.

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in MongoDB, JWT, Cloudinary and Gemini settings
npm start
```

Required: `MONGODB_URI`, `JWT_SECRET`. Media uploads need the three Cloudinary values. AI species suggestions require `GEMINI_API_KEY`; `GEMINI_MODEL` defaults to `gemini-3.8-flash`. AI being unavailable does not block a sighting submission. Configure `PLANNER_SIGNUP_CODE` for end-user/planner signup.

## Create the first Admin

Public registration deliberately does not allow the `admin` role. Register a normal account, then promote that trusted account in MongoDB Atlas using the exact email address:

```javascript
db.users.updateOne(
  { email: "trusted-admin@example.com" },
  { $set: { role: "admin" } }
)
```

Sign out and sign back in after the role change so the account receives a fresh JWT. Do not make an admin account publicly self-registerable.

## Frontend / Netlify

The root Vite build is configured by `netlify.toml`:

```bash
npm install
npm run build
```

Publish directory: `dist`. The root page forwards to `EcoLedger_Final/index.html`, and the static role pages are copied from `public/EcoLedger_Final/` into the build output. The frontend currently points to `https://ecoledger2-1.onrender.com/api`.

## Workflow

1. Contributor submits a sighting. It is always stored as `pending`.
2. If Gemini is configured, the backend creates an advisory identification/confidence and an optional authenticity caution from the supplied evidence and notes.
3. Admin reviews the evidence and AI advisory, then approves or rejects. AI does not make the final decision.
4. Approved sightings become visible to End users / Planners. Rejected sightings remain private to the contributor and Admin; the contributor sees the rejection reason.

## Limitations and responsible use

AI identification can be wrong and media authenticity analysis is not a forensic guarantee. Warnings must be treated as review prompts, not proof. GPS is optional and can be inaccurate or manipulated; avoid publicly exposing precise locations of threatened wildlife. Regional field plans/checklists remain local to the browser and are not synced between devices.

## Verification performed on this package

JavaScript syntax checks and static HTML inline-script parsing were run during packaging. This does not substitute for testing against your live MongoDB, Cloudinary account, Gemini API key, or Netlify/Render deployments.
