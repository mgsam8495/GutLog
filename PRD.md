# GutLog
## 1. Product Overview
A person preparing for a gastroenterology visit may remember a difficult evening but forget the timing of meals, sleep and symptoms. GutLog puts these observations on one local calendar. It helps people describe what happened without assigning a cause, scoring disease activity or recommending treatment.

## 2. Target Users
Korean-speaking people living with ulcerative colitis, Crohn’s disease or recurring bowel symptoms need brief entries away from home. Someone who takes regular medication also needs to distinguish a morning check from an evening one. A clinician can review a patient-selected printout without accessing the diary.

## 3. Project Goals
- Make a scheduled dose check reversible in one tap and open either entry form within two taps from any section.
- Preserve explicit zeros, missing observations and dated checks through reloads and backup recovery.
- Let readers inspect the sample behind a comparison and prepare a thirty-day summary without manual totals.

## 4. Core User Scenario
**Morning routine.** A new user adds a medicine for two daily slots. After taking the morning dose they tap its row. Only that slot shows the time. A second tap corrects a mistake. Tomorrow starts with fresh slots.

**Lunch and follow-up.** A user logs rice and pasta, gives pasta several tags and saves a photo. Later they record pain without a bowel movement. They correct the meal time and review both entries in chronological order.

**Before a visit.** A patient chooses the last 30 days, reviews bleeding dates, pain and missing days, reads their notes and saves a PDF through Print. They export CSV for a closer review and keep a private JSON backup separately.

\newpage

## 5. Feature List
Every feature below has **Must-have** priority for the MVP. Each entry gives its destination, behavior and acceptance test.

**F01 / All sections / Navigation and capture**  
Switch between four sections and open the shared meal or symptom chooser. Accept when either form starts at editable device-local time and works on a narrow screen.

**F02 / Home and History / Meals**  
Store named items with independent tags, a note and an optional compressed photo. Accept when two foods, overlapping tags and a custom tag survive reload and a previous name suggests editable tags.

**F03 / Home and History / Symptoms**  
Capture bowel status, Bristol 1–7, blood, mucus, gas and urgency 0–3, pain 0–10, tenesmus and notes. Accept when a pain-only event needs no stool type and blank scores remain distinct from zero.

**F04 / Home / Daily review**  
Show date, meal and bowel counts, symptom summary and a merged timeline. Accept when editing a time reorders entries and confirmed deletion updates totals.

**F05 / Home and History / Medication**  
Start empty. Support names, notes, multiple standard or custom slots and weekday patterns. Accept when checks are timestamped, reversible and independent by date and slot. Schedule changes and deactivation preserve earlier history.

**F06 / Home and History / Lifestyle**  
Save sleep hours, stress, overall condition and notes. Accept when editing replaces the same day’s entry and deletion leaves other dates intact.

**F07 / History / Calendar**  
Browse months and filter by type and inclusive dates. Accept when a selected day exposes editable records and calendar states distinguish missing days, unscored entries and scored days including zero.

\newpage

**F08 / Analytics / Trends**  
Offer 7, 14, 30 days and custom dates. Plot bowel counts, five daily score means and Bristol frequencies. Compare sleep and stress with symptoms. Accept when gaps stay visible and sample counts accompany results.

**F09 / Analytics / Food comparison**  
Select a food or tag. Compare daily means with and without a logged match, then inspect symptoms within 6, 12, 24 or 48 hours. Accept when repeated tags count once per date, missing meals are excluded and overlaps are disclosed.

**F10 / Report / Visit summary**  
Show meal totals, mean bowel count, blood dates and counts, mean and peak pain, other symptoms, checks, lifestyle, tags, notes and trends. Accept when the selected period prints without controls and exports as CSV.

**F11 / Data settings / Portability**  
Keep versioned JSON locally. Accept when a valid backup restores photos and schedules, invalid input leaves data intact and full deletion requires confirmation. Explain privacy and loss risks.

**F12 / Release / Public access**  
Publish source and documentation on GitHub and the app on Vercel. Accept after signed-out navigation, interaction and reload checks on the production URL.

**Future work.** Defer authentication, cloud sync, photo recognition and medicine lookup. Exclude nutrition accounting, diagnosis and treatment advice.

## 6. Page Structure
Home prioritizes medication, daily totals, lifestyle and the event stream. History pairs a month grid with the filtered stream. Analytics moves from trends to comparisons and matching timestamps. Report groups observations for print. Shared controls open data settings and capture sheets.

\newpage

## 7. Technical Requirements
Use Next.js, React, TypeScript, Tailwind CSS and Recharts. Isolate LocalStorage and pure calculations from UI. Give meals, items, categories, symptoms, medicines, schedules, checks and daily lifestyle entries IDs and creation/update times. Keep an optional external medicine identifier. Use Git for revisions. Send no diary content to a server.

**Observation rules.** Use inclusive local dates. Bowel frequency counts affirmative events per day with a symptom entry, including explicit negative responses. Divide by observed symptom days only. For score trends average supplied values per day. For visit scores average supplied events and count positive blood events separately. Calendar shading uses the highest recorded fraction of a scale, never a clinical index.

**Food comparisons.** Partition meal days by the presence of a matching tag or name. Within each group average daily means equally for each score and show contributing days. A missing tag on a logged day only means no match was logged. Show a sparse-data caution below three observations per group. This is a display rule with no statistical significance.

**Time windows.** Restrict both events to the chosen period. Match strictly after a meal through the selected limit inclusive. List overlapping matches and count distinct symptom records separately. Partial windows near the end may miss later observations. Unchecked doses are unconfirmed. No observation supports a causal inference.

## 8. Design Requirements
Use Korean labels, teal accents, pale backgrounds and distinct meal and symptom icons. Keep large touch controls, bottom navigation on phones and visible focus states. Explain empty states, missing values and the risks of unencrypted local storage. Use readable print margins and omit navigation from the visit copy.

## 9. Milestones
1. Approve scope through a written specification and acceptance tests.
2. Model dated entries and prototype the dashboard and capture flow.
3. Complete history, comparisons, export and recovery.
4. Run build, calculation and browser checks. Reconcile the feature list.
5. Publish, verify anonymous access and attach final links and PDFs.

**Implementation review.** F01–F11 are implemented locally. The four sections share one route and custom queries cover up to 366 days to bound chart and calendar work. F12 was checked on the public Vercel site. See TEST_REPORT.md for traceability.

GitHub Repository URL — https://github.com/mgsam8495/GutLog

Vercel Deployment URL — https://gut-log-seven.vercel.app
