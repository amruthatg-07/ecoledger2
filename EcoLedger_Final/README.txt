ECOLEDGER FRONTEND PACKAGE

Files: login.html, signup.html, index3.html (original contributor field journal design), explore.html (end-user wildlife database), planner.html, dashboard.html, leaderboard.html, login.css, dashboard.css, signup.js.

Run using a local web server (recommended): from this folder run `python -m http.server 8000`, then open http://localhost:8000/login.html. Do not open via file:// if you need GPS; browser geolocation generally requires HTTPS or localhost.

GPS: Contributor page has a Capture my GPS location button. The browser asks for permission. On success, latitude/longitude are attached to the sighting; clicking the map also selects coordinates manually. If permission is denied/unavailable/timeouts, the status text explains what to do.

Shared data: Contributor submissions are stored in IndexedDB database WildlifeLedgerDB, object store sightings. The explore.html end-user page reads that same database on the same browser and origin and renders statistics, filters, records, and map pins.

IMPORTANT LIMITS: This is a frontend-only demo. IndexedDB is local to the browser/device and does not sync across users/devices. Login/signup currently store a demo role/session in localStorage and do NOT authenticate securely. A production deployment needs a backend API/database and real authentication/authorization. Browser camera/microphone/GPS permissions require HTTPS or localhost.


UPDATED ROLE FLOW
------------------
Open index.html (or login.html) first. The sign-in page has a Create an account link to signup.html.
Choose Contributor to open index3.html, which is the original wildlife field journal with GPS/map capture.
Contributors submit sightings; the shared records browser is not shown on the contributor page.
Choose End user / Planner to open explore.html, where the recorded sightings database, filters and map are shown.
This remains a browser-local demo using IndexedDB and localStorage, not secure production authentication or cross-device sync.

PLANNER DATA DISPLAY: The planner now displays records carrying a contributorEmail field, which is written by the current contributor submission form. Older demo/test rows without that field are ignored, not deleted.
