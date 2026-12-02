# Private Apps Script deployment

The Apps Script web app is the private runtime for this application. GitHub stores
the source; GitHub Pages must not host this private frontend because it would not
have the authenticated `google.script.run` connection to the database.

## Prepare the Apps Script project

1. In the Apps Script project, replace the server code with `backend.gs`.
2. In **Project Settings > Script Properties**, set:
   - `SPREADSHEET_ID` to the ID of the test Spreadsheet copy.
   - `GEMINI_API_KEY` only if AI SOP generation is needed.
3. Generate the HTML file from the repository root:

   ```powershell
   node scripts\build-apps-script.js
   ```

4. Replace the Apps Script HTML file named `index` with
   `dist\apps-script\index.html`.
5. Test the deployment against the test Spreadsheet copy first. Do not initialize
   or reset the database; the backend intentionally has no reset API.

## Deploy privately

Create a new web app deployment that executes as the deploying account and is
available to **Only myself**. Apps Script's Google sign-in controls access to the
web app; the WMS login remains an additional application-level sign-in.

Keep the deployment restricted. The HTTP `doPost` API is disabled; the frontend
uses `google.script.run` from the private Apps Script page. Script Properties
must not be copied into the frontend or committed to GitHub.
