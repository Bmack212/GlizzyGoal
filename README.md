# Glizzy Goal

A festive 4th of July leaderboard app built with React, Tailwind CSS, Firebase Authentication, and Firestore.

## Project structure

- src/App.jsx
- src/Leaderboard.jsx
- src/ProgressBar.jsx
- src/FirebaseConfig.js
- src/main.jsx
- src/styles.css
- firestore.rules
- .env.example

## Setup

1. Create a Firebase project and enable Authentication and Firestore.
2. Copy .env.example to .env and fill in your Firebase config values.
3. Deploy Firestore rules:
   - `firebase deploy --only firestore:rules`
4. Install dependencies:
   - `npm install`
5. Start the app:
   - `npm run dev`

## Notes

- Only the currently signed-in user can increment their own hot dog total.
- The global total is updated atomically through Firestore.
- The leaderboard and progress bar use `onSnapshot` for real-time updates.
