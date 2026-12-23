# Santa Surprise Website

## Files
- `index.html` — page structure
- `style.css` — Christmas styling
- `app.js` — form, SMS OTP, save-to-Firestore, reveal
- `firebase-config.js` — paste your Firebase web app config here
- `assets/santa-surprise.webp` — the image you supplied

## Firebase setup
1. Create a project at https://console.firebase.google.com/
2. Add a Web App and copy its config into `firebase-config.js`.
3. In Authentication, enable **Phone** sign-in.
4. In Firestore Database, create a database.
5. Paste `firestore.rules` into Firestore > Rules and publish.
6. In Authentication > Settings > Authorized domains, add your GitHub Pages hostname (for example `YOUR-USERNAME.github.io`).
7. For testing, use Firebase's fictional phone numbers/test codes first. Real SMS delivery may have quotas and charges; check current Firebase pricing and SMS limits.

## Run locally
Use a local static server (for example VS Code Live Server) or deploy the files to GitHub Pages. Opening `index.html` directly may cause Firebase/reCAPTCHA issues.

## GitHub Pages
Upload the contents of this folder to a GitHub repository, then enable Pages in the repository settings. Keep `firebase-config.js` populated with the web config; Firebase web config is not a server secret. Never put service-account keys or private credentials in this repository.

## Important notes
- The 3-second retry delay is a front-end convenience, not strong rate limiting; it can be bypassed. Firebase's own abuse protections and quotas still apply.
- Firestore rules prevent public reads. View visitor entries from Firebase Console > Firestore Database.
- Tell visitors clearly that their name, phone number, email, and wish will be collected and stored. Only collect details you genuinely need.
