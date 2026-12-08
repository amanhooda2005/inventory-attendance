# Inventory and Attendance

A mobile-friendly web app for tracking stock (in/out movements, low-stock alerts, analytics) and staff attendance with GPS check-in against a site radius.

- One admin and four user accounts.
- Data is shared between phones through Firebase (free Spark plan).
- Until `FIREBASE_CONFIG` in `index.html` is filled in, the app runs in demo mode and keeps records in each browser only.

## Firebase setup

1. Create a project at https://console.firebase.google.com (Google Analytics can be off).
2. **Authentication** → Get started → Sign-in method → enable **Email/Password**. Under **Users**, add:
   `admin@example.com`, `user1@example.com`, `user2@example.com`, `user3@example.com`, `user4@example.com`, each with its password.
   People sign in to the app with just the part before `@` (for example `user1`).
3. **Firestore Database** → Create database → production mode → region `asia-south1` (Mumbai). Open **Rules**, replace them with the contents of `firestore.rules`, and publish.
4. **Project settings** → Your apps → add a **Web** app → copy the `firebaseConfig` object into `FIREBASE_CONFIG` near the top of the script in `index.html`.

## Accounts

- `admin` sees every tab, the staff board, the full attendance log, sets the site location and edits staff names.
- `user1` to `user4` see analytics and stock, and only their own attendance.
- Anyone can change their own password under **Account**. To reset a forgotten one, delete that user in Firebase Authentication and add them again with the same email; their records are kept.

## Add to home screen

Open the site on a phone, then use the browser's **Add to Home screen** (Android Chrome) or **Share → Add to Home Screen** (iPhone Safari). It opens full screen like an app.
