# CareerDesk • AI Job Search Coach

[![License Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-076b57.svg)](LICENSE)

[**Try the live demo**](https://jamesno.github.io/CareerDesk-AI-Job-Search-Coach/) · [Run locally](#run-locally) · [View tests](tests/smoke.cjs)

CareerDesk helps a job seeker answer three questions before a recruiter calls. Which résumé did I send? What pay range did we discuss? When should I follow up?

![CareerDesk demo dashboard with six fictional applications and two follow-ups due](assets/dashboard.jpg)

The tracker connects applications to recruiter details, résumé versions and cover letters. It runs in the browser with no backend or API key.

## Try a two-minute demo

1. Open **Applications** and select the sample Data Analyst interview. Review the linked recruiter and résumé.
2. Choose **Follow-ups**, open **Draft message**, and edit the suggested text. Messages stay in the browser until you copy them out.
3. Choose **+ Cover letter** under a job title. Review the suggested skills, replace the bracketed prompts with your own examples and export a Word file.
4. In **Coach**, ask “Who should I contact?” or “Show my progress.” Select an application to narrow the answer.

All sample applications and recruiter interactions are fictional. Use invented data on public demo sites.

## Run locally

Clone this repository and serve the static files with Python 3.

```sh
git clone https://github.com/jamesno/CareerDesk-AI-Job-Search-Coach.git
cd CareerDesk-AI-Job-Search-Coach
python -m http.server 8000 --bind 127.0.0.1 --directory docs
```

Open [localhost:8000](http://localhost:8000). On Windows, use `py` if Python is installed through the Windows launcher. Select **Exit demo** for an empty workspace. Keep the same browser profile, host and port to return to saved records.

## Features

| Workspace | What it does |
| --- | --- |
| Applications | Tracks incoming recruiter contacts separately from submitted applications. Records status history, pay ranges in USD, job links, dates and next actions. |
| Résumés | Saves named versions and Word or PDF attachments. Compares typed text with job descriptions and supports printing to PDF. |
| Recruiters | Links a contact to multiple opportunities and tracks contact methods. |
| Follow-ups | Lists dated reminders and drafts messages appropriate to the hiring stage. |
| Cover letters | Creates editable templates, duplicates versions, records draft or submission status and exports DOCX or PDF through print. |
| Coach | Prioritizes open jobs and offers interview prompts, keyword comparisons and writing suggestions. |

## How it works

- [app.js](docs/app.js) handles the interface, IndexedDB persistence and coaching. A small multinomial naïve Bayes classifier identifies five question types. Rules use the selected records to choose next steps. The coach cannot search email, send messages or submit applications.
- [writer.js](docs/writer.js) ranks spelling candidates using character trigrams and career vocabulary. English writing rules suggest corrections. A compatible browser with an available language model can offer an optional on-device review. Check factual claims before accepting edits.
- [letters.js](docs/letters.js) builds editable letters from saved details and packages the document as Office Open XML. Uploaded résumé files are stored as attachments. Paste text into the editor to use it for writing checks.
- [Dictionary credits and permissions](docs/dictionary-license.txt) accompany the English word list derived from SCOWL.

## Privacy and backups

Records stay in browser storage on the hosting origin. Different pages under one GitHub Pages hostname can share that origin. Use a dedicated local origin for personal records. Clearing site data can remove saved work. Export backups regularly and keep them private. A backup is unencrypted JSON and can contain attachments, notes and contact information. Restore replaces the current workspace. Only import backups you created and trust.

## Testing

Run `node tests/smoke.cjs` with Node.js 22 or later. The dependency-free checks cover the demo records, due dates, coaching intents, compensation validation, letter generation and writing suggestions.

For a browser check, create a fictional application with two contact methods and a pay range. Save, reload, then verify that both values persist. Duplicate a linked letter, delete the fictional application and confirm both letters remain.

## Roadmap

- Add calendar export for reminders.
- Track interview conversion by job source.
- Improve keyboard navigation and automated browser coverage.

## License and participation

The [Apache-2.0 license](LICENSE) applies to original software contributions released by the maintainer to the extent the maintainer holds the relevant rights. Third-party materials retain their own terms. See [copyright](COPYRIGHT.md) and [third-party notices](THIRD_PARTY_NOTICES.md).

[Contributing](CONTRIBUTING.md) · [Reporting a security issue](SECURITY.md)
