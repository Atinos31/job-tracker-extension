# Job Tracker Privacy

Last updated: December 1, 2026

Job Tracker stores application records in Chrome's local extension storage. Records stay in the current Chrome profile and are not uploaded to a Job Tracker server. They do not automatically sync to another browser, device, or Chrome profile.

When you open the extension popup, it may read the active page's title and job-posting details to prefill the form. This happens only on the active tab and only when you open the popup. Extraction is best-effort; review and edit the fields before saving. Restricted browser pages may not allow extraction.

When you click a Gmail search link, the extension opens Gmail with search terms based on that application's company and role. Those terms are included in the Gmail URL so Gmail can run the search. The extension does not access or read your inbox.

The extension does not use analytics, advertising, or remote code, and does not send saved records to a Job Tracker server. CSV and JSON files are created locally when you request an export.

Use the dashboard's backup feature before uninstalling the extension, changing Chrome profiles, or moving to another browser. Imported backups are validated and merged; matching application IDs or job URLs are skipped rather than replacing existing entries.
