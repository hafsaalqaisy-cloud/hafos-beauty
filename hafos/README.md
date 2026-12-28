# Hafos Beauty
1. Install Node.js (LTS), then run `npm install`.
2. In the Firebase console: create a project and a web app, enable Email/Password sign-in and Firestore.
3. Copy `.env.example` to `.env` and fill in the web app config.
4. Publish `firestore.rules` (paste into the console Rules tab).
5. `npm run dev`
6. Make yourself admin: register, then create the document `admins/<your user UID>` in Firestore. Add products from /admin.
7. Deploy: `npm run build` then `firebase deploy`.

Known limitations: order totals and stock changes come from the client (move to Cloud Functions for production); no payment; no automated tests yet.
AI assistance (Claude) was used for the initial code; acknowledge it in the report.
