# CareerBoard — full-stack job portal demo

Local job board with searchable fictional vacancies, location and employment filters, pagination, duplicate-safe applications and a server-key-protected employer workspace. Node.js built-in HTTP and SQLite; responsive vanilla browser UI.

## Start
Node.js 22.13+.
```sh
npm test
# Optional employer operations: choose a local key of at least 16 characters.
EMPLOYER_KEY=replace-with-your-local-key npm start
```
On PowerShell use `$env:EMPLOYER_KEY = 'replace-with-your-local-key'` before `npm start`. Open http://127.0.0.1:3003. Without a key employer endpoints fail closed. Use fictional email addresses only. No applications or messages are sent to real employers.

API: GET /api/jobs (q, location, type, page), POST /api/jobs/{id}/apply (name,email,cover), POST /api/admin/jobs (title,company,location,type,description), GET /api/admin/jobs/{id}/applications, POST /api/admin/jobs/{id}/close. Admin requests use a bearer key. Four automated tests cover filtering, duplicate prevention, creation and API access controls.

AI-assisted portfolio demo. Not a production recruiting system; no user identity, email delivery, resume uploads, employer-specific ownership, applicant tracking workflow or privacy-compliance guarantees.

## Continuous integration

[![CI](https://github.com/may786/fullstack-job-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/may786/fullstack-job-portal/actions/workflows/ci.yml)

The GitHub Actions workflow is configured for pushes, pull requests and manual runs. To reproduce the automated verification locally after satisfying the setup prerequisites:

```sh
npm test
```

A configured workflow is not evidence that a run succeeded; check the Actions tab for the latest result. This repository is a portfolio demonstration, not a production deployment.
