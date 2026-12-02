# Job Tracker

A local-first Chrome extension for saving job listings, tracking application progress and follow-ups, and exporting your records.

The interface follows Chrome's display language and is available in English, French, Dutch, and German.

## Features

- Save a job from the current page with best-effort title, company, and location extraction. All details remain editable.
- Track saved and applied dates, status changes, follow-up dates, next actions, and notes.
- Search and filter applications, see follow-ups due in the next seven days, and manage applications in a Kanban board or editable table.
- Open a Gmail search for an application's company and role without granting the extension inbox access.
- Export the filtered list as CSV, create a JSON backup, or merge records from a backup.

## First use

1. Open a job listing and click the Job Tracker toolbar icon.
2. Review the title, company, and location. Automatic capture depends on what the page exposes; correct any fields that are missing or inaccurate.
3. Choose the current status and save. Use the dashboard board to move applications between statuses, or switch to the table to edit details.
4. Download a JSON backup before changing Chrome profiles or uninstalling. Data is stored per Chrome profile and does not automatically sync between devices.

## Run locally

1. Install dependencies with `npm install`.
2. Build the extension with `npm run build`.
3. In Chrome, open `chrome://extensions`, enable **Developer mode**, and choose **Load unpacked**.
4. Select this project's `dist` directory.

After making code changes, rebuild and reload the extension from `chrome://extensions`.

If the popup reports that `chrome.scripting` is unavailable, run `npm run build`, then click **Reload** for the unpacked extension in `chrome://extensions`. Confirm the loaded folder is this project's `dist` directory and refresh the job page before opening the popup.

## Share a test build

Run `npm run build`, then share the contents of `dist` as a ZIP with testers (the ZIP should contain `manifest.json` at its root). Testers extract it, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the extracted folder. This installation method does not update automatically.

For general distribution, publish through the Chrome Web Store so users can install and receive updates through Chrome. Before submission, host [PRIVACY.md](./PRIVACY.md) at a public URL and prepare a store description and screenshots. The extension's narrow purpose is to save and organize job applications; the `activeTab` and `scripting` permissions are used for user-triggered job-page capture.

## Data and privacy

Application records are stored in the browser's `chrome.storage.local`. The extension does not send records to a server. Page details are read only for the active tab when you open the extension popup, using the `activeTab` and `scripting` permissions. Restricted browser pages may not allow extraction; you can still enter the details manually.

Use **Download backup** to save a JSON copy of your records. **Import backup** validates the file and merges new records without replacing existing ones; entries with a matching ID or job URL are skipped. Keep backups somewhere safe, since they may contain private job-search information.

See [PRIVACY.md](./PRIVACY.md) for the full privacy statement.

## Development

- `npm run dev` starts the Vite development server.
- `npm run build` type-checks and builds the extension.
- `npm run lint` runs ESLint.
- `npm test` runs the focused storage regression tests.
