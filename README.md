# Inventory and Attendance

A mobile-friendly web app for tracking stock and staff attendance.

- Stock in and out with serial numbers: paste or scan many serial numbers at once, tap serial numbers to issue them, search by serial number, and see each unit's history.
- Import stock lists from Excel (.xlsx, .xls), CSV, PDF (with selectable text), Word (.docx) or JSON. Columns are detected automatically and can be adjusted before importing.
- Invoices: make a GST invoice for a customer from items in stock; generating it takes those items (and serial numbers) out of stock in one step, logged under the person who made it. Print or save as PDF.
- Wire is a separate category counted in metres, kept out of unit counts.
- Staff check in and out from their phones; each check-in and check-out records where they were, with an address and a map link in the attendance log.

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

- `admin` sees every tab, today's staff board with locations, the full attendance log, and edits staff names. The admin does not check in.
- `user1` to `user4` see analytics and stock, check in and out, and see only their own attendance.
- Anyone can change their own password under **Account**. To reset a forgotten one, delete that user in Firebase Authentication and add them again with the same email; their records are kept.

## Add to home screen

Open the site on a phone, then use the browser's **Add to Home screen** (Android Chrome) or **Share → Add to Home Screen** (iPhone Safari). It opens full screen like an app.

## Notes

- Addresses come from OpenStreetMap's free Nominatim service. If it can't be reached, the coordinates and a map link are still saved.
- File reading uses SheetJS, pdf.js and mammoth, loaded only when a file is imported. Photos and scanned PDFs can't be read.
