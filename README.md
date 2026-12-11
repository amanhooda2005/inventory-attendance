# Inventory and Attendance

A mobile-friendly web app for tracking stock and staff attendance.

- Stock in and out with serial numbers: paste or scan many serial numbers at once, tap serial numbers to issue them, search by serial number, and see each unit's history.
- Import stock lists from Excel (.xlsx, .xls), CSV, PDF (with selectable text), Word (.docx) or JSON. Columns are detected automatically and can be adjusted before importing.
- Invoices: make a GST invoice for a customer from items in stock; generating it takes those items (and serial numbers) out of stock in one step, logged under the person who made it. Print or save as PDF.
- Wire is a separate category counted in metres, kept out of unit counts.
- Customer page (`customer.html`): customers sign in with a login an admin made for them, browse the product portfolio (name and model number), add quantities, and send the request to the admin they choose. Only that admin sees it, under **Invoices**, and can turn it into an invoice.
- Staff check in and out from their phones; each check-in and check-out records where they were, with an address and a map link in the attendance log.

- One admin and four user accounts.
- Data is shared between phones through Firebase (free Spark plan).
- Until `FIREBASE_CONFIG` in `index.html` is filled in, the app runs in demo mode and keeps records in each browser only.

## Firebase setup

1. Create a project at https://console.firebase.google.com (Google Analytics can be off).
2. **Authentication** → Get started → Sign-in method → enable **Email/Password**. Under **Users**, add:
   `admin@example.com`, `user1@example.com`, `user2@example.com`, `user3@example.com`, `user4@example.com`, each with its password.
   People sign in to the app with just the part before `@` (for example `user1`).
3. **Firestore Database** → Create database → production mode → region `asia-south1` (Mumbai). Open **Rules**, replace them with the contents of `firestore.rules`, edit the two email lists at the top so they match the users under **Authentication → Users** exactly, and publish.
4. **Project settings** → Your apps → add a **Web** app → copy the `firebaseConfig` object into `FIREBASE_CONFIG` near the top of the script in `index.html`.

## Accounts

- `admin` sees every tab, today's staff board with locations, the full attendance log, and edits staff names. The admin does not check in.
- `user1` to `user4` see analytics and stock, check in and out, and see only their own attendance.
- Anyone can change their own password under **Account**. To reset a forgotten one, delete that user in Firebase Authentication and add them again with the same email; their records are kept.

## Customers

- An admin adds a customer under **Account → Customers**. The app makes a login from the customer's name plus 4 random digits (Test → `test4821`, Ravi Kumar → `ravikumar0537`; you can change it before creating) with a random password, shown once, to copy or send on WhatsApp.
- Customers sign in at `customer.html` on the same site. They can't open the staff app, and staff logins can't open the customer page.
- Switching a customer off stops them signing in. If a customer forgets their password, switch that login off and make a new one.
- Products: an admin makes a **product manager** login under **Account → Product managers** (`products1`, `products2`, …). Signing in with it on the product page shows an editing view: add a product, edit its name, model no., category or type, hide it from customers, or delete it. Admin logins can do the same there. Changes show to customers straight away, and the staff app's **Load product catalog** uses the same list.
- The first time a product manager or admin signs in on the product page, the built-in list in `catalog.js` is copied into the database; from then on the database list is the one that counts.
- The admins a customer can choose from are the ones who have signed in to the staff app at least once.

## Invoices

- Invoices use the company's commercial invoice layout: logo, business name and details, a black **COMMERCIAL INVOICE** panel with the invoice number and date, Bill To and Ship To, items (S.No, quantity, description, HSN/SAC, unit price, amount), CGST/SGST (or IGST) rows, the rounded total, the amount in words, account details, the declaration and the *System Generated Invoice* footer.
- An admin fills these in once under **Invoices → Your business details on invoices**: logo, business name, address (with the PIN code line), GSTIN, contact, email, bank name, account number and IFSC.
- Invoice numbers follow the financial year (`2026-27/01`, `2026-27/02`, …, a new series every April). To carry on from invoices made outside the app, type the next number (e.g. `10`) in **Next invoice number** and save. "My own prefix" keeps the older `INV-0001` style.
- **Ship to a different contact or address** in the invoice form fills the Ship To column; otherwise it repeats Bill To.

## Add to home screen

Tap **Install** at the top of the app. On Android (Chrome) and on a computer (Chrome or Edge) this installs it straight away; on iPhone it shows the steps (**Share → Add to Home Screen**). The app then opens from its own icon, full screen. The button is hidden when the app is already opened from the home screen.

`sw.js` is what lets browsers install it. It always loads the latest version and only uses a saved copy when there is no connection.

## Notes

- Addresses come from OpenStreetMap's free Nominatim service. If it can't be reached, the coordinates and a map link are still saved.
- File reading uses SheetJS, pdf.js and mammoth, loaded only when a file is imported. Photos and scanned PDFs can't be read.
