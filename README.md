# GutLog

## Project Overview
GutLog is a Korean-language, browser-only diary for a gastroenterology visit. Four sections share one Next.js route. The site begins with an empty diary and no medications.

## Motivation
Meal times, intermittent symptoms and medication checks can be hard to reconstruct at an appointment. GutLog keeps them together and distinguishes missing answers from explicit zeros.

## Target Users
People tracking recurring bowel symptoms, including people living with ulcerative colitis or Crohn’s disease.

## Main Features
- Home combines reversible dose checks, daily totals, lifestyle and a chronological stream. Open 기록하기 to add a meal or symptom. Select a saved row to review, edit or delete it.
- History combines a month grid with date and type filters. Pick a day to correct earlier checks or daily habits.
- Analytics plots daily scores and counts, Bristol distribution, sleep and stress. Compare foods or tags and inspect overlapping post-meal windows.
- Report summarizes recorded observations. Print to PDF or download CSV. Open the sliders icon for JSON recovery and deletion.

## Technology Stack
Next.js App Router, React, TypeScript, Tailwind CSS, Recharts, Lucide, bundled Noto Sans KR, Zod, LocalStorage, Node tests and Playwright. Git tracks changes. GitHub hosts the project. Vercel serves the production site.

## Project Structure
| Path | Responsibility |
|---|---|
| app/page.tsx | Local hydration, navigation, daily view, calendar and backup controls |
| app/forms.tsx | Meal, symptom, medication and lifestyle editors |
| app/insights.tsx, app/dates.tsx | Trends, comparison, visit report and ranges |
| app/style.css | Responsive layout and print rules |
| lib/model.ts | Typed schemas, validation, local calendar and schedule operations |
| lib/stats.ts | Pure aggregation, daily grouping and window joins |
| lib/storage.ts | Persistence, photo compression and exports |
| tests/ | Synthetic fixtures and end-to-end checks |

## Installation
Use Node.js 24 and npm. Extract the archive and open a terminal in the directory containing package.json.

```sh
npm install
```

## How to Run Locally
```sh
npm run dev
```
Open http://127.0.0.1:3000 in a modern browser. Stop with Ctrl+C. To verify the production build and run isolated browser tests, use the following commands.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
npm run start
```

Playwright starts its own production server on port 3189. CHROMIUM_PATH optionally points at a compatible executable. Use the same scheme, hostname and port to reopen a diary.

## Data Storage
The key gutlog:v1 contains a versioned document. Local dates and times drive grouping. Creation and update instants use ISO UTC. A schedule stores a historical name and effective dates. Checks link a date to a schedule ID. There is no diary API. Photos are compressed locally from at most 10 MiB to a JPEG data URL of at most 200,000 characters. Failed writes leave the last saved version in place.

CSV has one row per food, symptom, lifestyle entry or scheduled occurrence, with shared meal IDs. Dose timestamps use UTC. Unconfirmed slots have no timestamp. Photos are only in JSON. Restore replaces the entire diary after validation and confirmation.

## Limitations
LocalStorage is unencrypted and limited. Clearing site data, a different origin or losing the device can make records unavailable. Keep exports private. Avoid simultaneous edits in multiple tabs. Custom views cover up to 366 inclusive days per query. A symptom entry explicitly answers the bowel question, initially set to no. Missing scores remain null. Observed associations cannot diagnose disease or establish causality.

## Future Work
Optional authentication, cloud synchronization, photo recognition and external medication lookup are outside this release.

## Release
GitHub Repository URL — https://github.com/mgsam8495/GutLog

Vercel Deployment URL — https://gut-log-seven.vercel.app

See SUBMISSION.md for the submission checklist and TEST_REPORT.md for verified scope.
