# EcoLedger – Crowdsourced Wildlife Ledgers for Regional Planning

EcoLedger is a wildlife observation and regional conservation-planning platform. It enables contributors to record wildlife sightings and helps planners review observations, understand regional wildlife patterns, and organise field expeditions.

## Features

### Contributor
- Register and log in as a contributor
- Submit wildlife sightings with species, date, habitat, description, and GPS location
- View personal contribution statistics
- Track pending, verified, and rejected sightings
- Earn 10 points for each verified sighting
- View the contributor leaderboard

### Planner
- View submitted wildlife sightings
- Explore sightings on an interactive map
- Search and filter observations
- Verify or reject pending reports
- View species and habitat distributions
- Explore regional observation hotspots and conservation insights
- Create and manage field expedition plans

## Technology Stack

- **Frontend:** HTML, CSS, JavaScript, React, Vite
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas
- **Authentication:** JSON Web Tokens (JWT)
- **Maps:** Leaflet and OpenStreetMap

## Project Structure

```text
ecoledger2/
├── backend/
│   ├── config/
│   ├── models/
│   ├── routes/
│   └── server.js
├── EcoLedger_Final/
│   ├── login.html
│   ├── signup.html
│   ├── index3.html
│   ├── explore.html
│   ├── planner.html
│   └── leaderboard.html
├── src/
│   ├── components/
│   ├── api.js
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── .gitignore
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/amruthatg-07/ecoledger2.git
cd ecoledger2
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory. Add the environment variables required by the backend configuration, including your MongoDB Atlas connection string, JWT secret, and planner signup code.

Never commit your `.env` file or share its secrets publicly.

Start the backend:

```bash
node server.js
```

The backend uses port `5000` by default unless configured otherwise.

### 3. Run the React/Vite frontend

Open a separate terminal in the project root:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your terminal.

### 4. Open the HTML application

Open `EcoLedger_Final/login.html` using a local development server, such as VS Code Live Server.

Make sure the backend is running while using features that require the API.

## Database

EcoLedger uses MongoDB Atlas to store user accounts and wildlife sighting records.

The backend provides API routes for authentication, sightings, and user-related operations.

## Deployment

The application requires frontend and backend deployment:

- **Frontend:** Host the HTML application as a static website.
- **Backend:** Deploy the Express server to a Node.js hosting service.
- **Database:** Use MongoDB Atlas.
- Configure production environment variables securely.
- Update frontend API URLs to point to the deployed backend instead of `localhost`.
- Configure the backend CORS policy for the deployed frontend domain.

Deployment URLs will be added here once hosting is complete.

## Important Notes

- A sighting earns points when a planner verifies it.
- Field expedition plans currently use browser local storage and are not automatically shared between users.
- Photo, audio, and sketch features currently provide local preview/recording functionality; they are not yet uploaded and stored through the sightings API.

## Project Goal

EcoLedger aims to support community-driven wildlife documentation and help regional planners use reported observations to inform conservation activities and field survey planning.
