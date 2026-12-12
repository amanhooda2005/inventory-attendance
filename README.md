# Inventory and Attendance

A mobile-friendly web app for tracking stock and staff attendance.

- Stock in and out with serial numbers: paste or scan many serial numbers at once, tap serial numbers to issue them, search by serial number, and see each unit's history.
- Import stock lists from Excel (.xlsx, .xls), CSV, PDF (with selectable text), Word (.docx) or JSON. Columns are detected automatically and can be adjusted before importing.
- Invoices (switched off for now): make a GST invoice from items in stock; generating it takes those items (and serial numbers) out of stock in one step. To bring them back, set `INVOICES_ON` to `true` near the top of the script in `index.html`.
- Wire is a separate category counted in metres, kept out of unit counts.
- Partner portal (`customer.html`): partners sign in with a login an admin made for them, browse the product portfolio with pictures and details, compare products, and send a request with the project details to the admin they choose. Only that admin sees it, under **Requests**, adds the cost of each product and sends back a quotation.
- Staff check in and out from their phones; each check-in and check-out records where they were, with an address and a map link in the attendance log.

- One admin and four user accounts.
- Data is shared between phones through Firebase (free Spark plan).
- Until `FIREBASE_CONFIG` in `index.html` is filled in, the app runs in demo mode and keeps records in each browser only.

## Firebase setup

1. Create a project at https://console.firebase.google.com (Google Analytics can be off).
2. **Authentication** → Get started → Sign-in method → enable **Email/Password**. Under **Users**, add:
   `admin@example.com`, `user1@example.com`, `user2@example.com`, `user3@example.com`, `user4@example.com`, each with its password.
   People sign in to the app with just the part before `@` (for example `user1`).
   Staff, admins and partners stay signed in only until they close the tab or window (or the installed app). Opening the page again, or in a new tab, asks for the username and password again; reloading the page doesn't.
3. **Firestore Database** → Create database → production mode → region `asia-south1` (Mumbai). Open **Rules**, replace them with the contents of `firestore.rules`, edit the two email lists at the top so they match the users under **Authentication → Users** exactly, and publish.
4. **Project settings** → Your apps → add a **Web** app → copy the `firebaseConfig` object into `FIREBASE_CONFIG` near the top of the script in `index.html`.

## Accounts

- `admin` sees every tab, today's staff board with locations, the full attendance log, and edits staff names. The admin does not check in.
- `user1` to `user4` see analytics and stock, check in and out, and see only their own attendance.
- Anyone can change their own password under **Account**. To reset a forgotten one, delete that user in Firebase Authentication and add them again with the same email; their records are kept.

## Partners

- An admin adds a partner under **Account → Partners**. The app makes a login from the partner's name plus 4 random digits (Test → `test4821`, Ravi Kumar → `ravikumar0537`; you can change it before creating) with a random password, to copy or send on WhatsApp. A partner with the same name or phone number as an existing one isn't added twice; the app shows the existing login instead.
- **View login** shows a partner's username and password again at any time (only admins can see them). Logins made before this change show the username only; delete and remake those if the password is needed.
- **Delete** (tap twice) removes the partner and their login. Their past requests stay.
- Partners can change their own password with **Password** at the top of the partner portal. The new password is saved to their login record, so their admin sees it under **View login** (marked "Changed by the partner").
- Partners sign in at **https://partner.amgsecurities.com/** (its own Cloudflare Worker, set up below; partner.amgsecurities.workers.dev keeps working too). `customer.html` on the staff site keeps working too. The login messages admins copy or send on WhatsApp use the partner address. They can't open the staff app, and staff logins (other than admins) can't open the partner portal.
- The admins a partner can choose from are the ones who have signed in to the staff app at least once.

### Partner portal

- Each product shows its picture, and **View details** after the model number opens its description and main specifications. These come from the AMG product portfolio (PDF): pictures are in `img/p/`, descriptions and specifications in `window.PORTFOLIO_INFO` at the end of `catalog.js`. A picture, description or specifications a product manager enters in the portal replace the portfolio's for that product. Products the portfolio doesn't cover show what can be read from the product name.
- **Compare**: tick up to 4 products of the same category and press **Compare** to see them side by side; rows that differ are highlighted, and **Show only what is different** hides the rest.
- **Review and send** opens the request window: project details first (project name and customer name are required; bid and tender numbers are optional), then the products with pictures and a total, then who to send it to, the delivery address and a note. Steps at the top show what's done; missing fields are marked in red; the bar at the bottom shows what is being sent and to whom. Customer names from earlier requests are offered while typing, the admin from the last request is picked, what was typed is kept on the device until it's sent, a removed product can be brought back with Undo, and after sending the window shows a "Request sent" screen.
- Under **My requests** a partner can change a request they sent until it is invoiced or closed; the admin sees the changes straight away, marked **Updated by partner**. A request sent back shows the admin's note and a **Fix and resend** button. A quotation shows each product's unit price, amount and total, with GST not included.

### Requests (admin)

- **Requests** in the staff app groups the requests sent to that admin by partner: each partner shows their number of projects, how many are waiting and the total quoted (GST not included), and opens to their projects. **Find** searches partners, projects, customers, bid and tender numbers. **Projects** next to a partner under **Account → Partners** jumps there.
- Each project lists the requests sent to that admin, with each product's description, quantity, a **Cost per unit** box and the amount (cost × quantity), the total, and a red note that GST is not included.
- **Edit request** changes quantities, removes or adds products and corrects the project details; the partner sees the changes. **Send back** returns the request with a note saying what needs fixing. **Send quotation** sends the costs to the partner once every product has a cost.
- **Download quotation** (admin, on a quoted request; partner, under My requests) saves the quotation as a PDF: who quoted it and to whom, the date, project details, products with model numbers, quantity, unit price and amount, the total, "GST is not included in these prices." and the admin's note. It is made in the browser by `quote-pdf.js` (the PDF maker loads from jsDelivr only when the button is pressed).
- When two different partners enter the same project name, customer name, bid number or tender number, the admins they sent to see a **Possible duplicate** note naming the other partner. Nothing is blocked.

### Products

- An admin makes a **product manager** login under **Account → Product managers** (`products1`, `products2`, …). Signing in with it on the partner portal shows an editing view: add a product, edit its name, model no., category, type, picture, description, features and specifications, hide it from partners, or delete it. Admin logins can do the same there. Changes show to partners straight away, and the staff app's **Load product catalog** uses the same list.
- The first time a product manager or admin signs in on the partner portal, the built-in list in `catalog.js` is copied into the database; from then on the database list is the one that counts.

## Disk space calculator

`disk-calculator.html` is a CCTV storage calculator in the same look as the other pages, at **https://calculator.amgsecurities.com/** (its own Cloudflare Worker, set up like the partner portal below; disk-calculator.amgsecurities.workers.dev and `staff.amgsecurities.com/disk-calculator` keep working too). Required: cameras, retention days, resolution, frame rate, codec, recording mode and hours per day. These fill in an estimated bitrate per camera (typical recommended camera bitrates: H.264 at 25 fps, H.265 about half of that, smart codecs about half again); type the camera's real bitrate there to use it instead, or press **Use estimate** to go back. It shows the total storage, per-camera and per-day usage and a recommended set of hard disks, and updates as you type. It needs no sign-in. It always uses the light look (no dark theme). Inputs are remembered on the device.

## Monthly attendance report

- **Correcting attendance** (admins): in the Attendance log, pick the date and press **Edit** next to a person to add a missed check-in, change the check-in or check-out time, add a missing check-out, or **Mark absent** (tap twice) to remove the day. Edited days show "Edited by" the admin, in the log and in the staff member's own log.
- **Monthly attendance report** (admins, Attendance tab): pick a month to see each staff member's working days, days present, days absent and hours worked. Saturdays and Sundays are off days; an admin can tap one under **Saturdays and Sundays** to make it an open (working) day, and tap it again to make it off (saved once for all admins). Absent means a working day with no check-in; today isn't counted as absent until it's over. Staff can't check in on an off day: their Mark attendance card says today is an off day, and check-in opens as soon as an admin makes the day an open day (someone already checked in can still check out). The admin's attendance log shows "Off day" for that date. Check-ins made before a day was turned off show as "off days worked". Hours count only days with a check-out.
- **Downloads**: **PDF** and **Excel** next to each person give that person's month, day by day (date, day, status, check-in, check-out, hours). **Download all (PDF)** and **Download all (Excel)** give a summary of everyone, then each person's days (in Excel, a Summary sheet and one sheet per person). The PDF and Excel makers load only when a button is pressed.

## Look and feel

- **Header**: stays on top and shrinks to a thin bar (logo, tabs, search, account) once you scroll down. Install app, Dark mode and Sign out are in the menu behind the round button with your initials.
- **Search** (top of every tab; **Ctrl K** or **⌘ K**; the magnifier on phones): finds items, serial numbers, the stock log, and for admins partners and requests. Pick a result to jump straight to it.
- **Messages**: confirmations such as "Checked in" or "Saved" slide in at the bottom for a few seconds; problems still show next to the form.
- **Attendance** (staff): a live clock, today's status and one big button (Check in, then Check out), with today's times and location beside it.
- **Analytics**: stock in and out for the last 4 weeks, and for admins the number of staff present each day this month.
- **Colours** mean the same everywhere: green done or fine, red a problem, amber waiting, orange new or open, grey off or closed.
- Closed Stock sections show a one-line summary; tables show grey placeholders while loading, and say what goes there when empty.
- **Partner portal**: each request shows Sent → Seen → Quoted; products can also be filtered by resolution (2 MP, 4 MP …), and the category, type and resolution chips stay at the top while scrolling; the cart bar stays at the bottom. Change password, Dark mode and Sign out are in the menu behind the partner's initials.
- **Offline**: when the internet drops, a thin bar on top of both sites says so (the screen keeps showing the last loaded data); a pop-up says when it's back.

## Open and close

- Every section in the Stock, Requests, Attendance and Accounts tabs, each partner and each project has an open/close button (or tap its heading). Sections in the Stock tab start closed (Record stock in, Add an item, Import from a file, Items, Stock log); everything else starts open. Whatever you open or close stays that way on that device. **Open all** and **Close all** in Requests work on partners and projects. The Analytics tab has none.

## Invoices (switched off for now)

- Invoices use the company's commercial invoice layout: logo, business name and details, a black **COMMERCIAL INVOICE** panel with the invoice number and date, Bill To and Ship To, items (S.No, quantity, description, HSN/SAC, unit price, amount), CGST/SGST (or IGST) rows, the rounded total, the amount in words, account details, the declaration and the *System Generated Invoice* footer.
- An admin fills these in once under **Requests → Your business details on invoices** (when invoices are switched on): logo, business name, address (with the PIN code line), GSTIN, contact, email, bank name, account number and IFSC.
- Invoice numbers follow the financial year (`2026-27/01`, `2026-27/02`, …, a new series every April). To carry on from invoices made outside the app, type the next number (e.g. `10`) in **Next invoice number** and save. "My own prefix" keeps the older `INV-0001` style.
- **Ship to a different contact or address** in the invoice form fills the Ship To column; otherwise it repeats Bill To.

## Partner portal and calculator addresses (Cloudflare)

The staff site runs on the Cloudflare Worker `stock` at **https://staff.amgsecurities.com/** (stock.amgsecurities.workers.dev keeps working too). The partner portal runs on a second Worker, `partner`, built from the same repository:

1. Cloudflare dashboard → **Workers & Pages** → **Create** → **Import a repository** → pick `amanhooda2005/inventory-attendance`.
2. **Project name**: `partner` (it must match the name in `wrangler.partner.jsonc`).
3. **Deploy command**: `npx wrangler deploy --config wrangler.partner.jsonc` (leave the build command empty).
4. Deploy. The portal is then at https://partner.amgsecurities.workers.dev/ and updates on every push, like the staff site.

`partner-worker.js` makes the partner portal the home page there and keeps the staff app and repository files off that address.

The disk space calculator has a third Worker, `disk-calculator`, set up the same way: project name `disk-calculator`, deploy command `npx wrangler deploy --config wrangler.calculator.jsonc`. `calculator-worker.js` serves only the calculator (and the logo and icon files) on that address.

## Add to home screen

Tap **Install** at the top of the app. On Android (Chrome) and on a computer (Chrome or Edge) this installs it straight away; on iPhone it shows the steps (**Share → Add to Home Screen**). The app then opens from its own icon, full screen. The button is hidden when the app is already opened from the home screen.

`sw.js` is what lets browsers install it. It always loads the latest version and only uses a saved copy when there is no connection.

## Notes

- Addresses come from OpenStreetMap's free Nominatim service. If it can't be reached, the coordinates and a map link are still saved.
- File reading uses SheetJS, pdf.js and mammoth, loaded only when a file is imported. Photos and scanned PDFs can't be read.
