# GutLog verification

**Run date** 2026-12-18 · Linux · Node 24.24.0 · Next.js 16.5.3 · headless Chromium · synthetic data only.

Pass covers the named checks. Fail identifies a requirement that remains unmet. Not Tested means no execution evidence. This is a self-review, not a grade.

## Technical checks
| Check | Status | Evidence |
|---|---|---|
| npm install | Pass | Dependency installation completed, lockfile included. ESLint 9 emitted a support warning. |
| npm run dev | Pass | Loopback server, fresh project copy, 375px navigation smoke test via DEV=1. |
| npm run lint | Pass | ESLint on app, lib and tests. |
| npm run build | Pass | Webpack production compilation, TypeScript and static generation completed. |
| npm test | Pass | Six Node tests passed. |
| npm run e2e | Pass | Six production Playwright tests passed. Same suite uses CHROMIUM_PATH when supplied. |
| Real iOS / Android, Firefox and Safari | Not Tested | Viewport emulation in Chromium only. |
| Public GitHub and Vercel publication | Fail | No authenticated publishing session. |
| Vercel availability, anonymous navigation, interactions and reload | Not Tested | No deployment URL. |

## Requirements traceability
Test names refer to tests/diary.spec.ts and tests/data.test.ts. The scope of each result is the behavior listed.

| PRD | Implementation and check | Evidence | Status |
|---|---|---|---|
| F01 | Four sections, empty dashboard, shared chooser and symptom dialog, page and dialog width | Navigation at 375, 768 and 1360 px | Pass |
| F02 | Create two foods, several tags and custom tag, recall tags by name, compress image, save, reload, edit and delete | Diary round trip at 390 px | Pass |
| F03 | No bowel event, explicit zero vs missing blood, change to Bristol 4 and pain 4, delete | Diary round trip | Pass |
| F04 | Meal at 08:00 and symptom at 09:00 in order, timestamp editing and date change | Diary round trip and source sort in stats.ts | Pass |
| F05 | Add two slots, check, undo, check, advance clock, deactivate, inspect and reverse yesterday’s check | Medicine history | Pass |
| F05 | Custom slot, weekday selection, rename, remove one slot, weekday exclusion | Schedule revision and slot isolation | Pass |
| F06 | Sleep, stress, condition, same-day edit and delete | Diary round trip and lifestyle correction | Pass |
| F07 | Calendar date selection, type filter, multi-day input, no scores vs explicit zero | Diary round trip, custom dates, level test | Pass |
| F08 | Render charts, switch 14/30 days, custom ranges, bowel denominator | Navigation, diary round trip, custom dates and missing values | Pass |
| F09 | Repeated foods and tags counted once, missing meal excluded, balanced daily weights | Grouping tests and 5.5 mean fixture | Pass |
| F09 | Exact upper bound included, same moment excluded, 4 pairs vs 2 unique, selected dates only | Overlap test, 6-hour UI check | Pass |
| F10 | 30-day report, CSV download and content, browser print output | Diary round trip, CSV row width and formula guard, two-page fixture PDF | Pass |
| F11 | Reload, JSON download, confirmed deletion, restore, reject invalid structure and duplicate IDs | Diary round trip and backup integrity | Pass |
| F12 | Source prepared under Git, remote release missing | Login required | Fail |

## Scope and corrections
- Initial server startup failed on interface enumeration. Binding loopback resolved it. A concurrent dev lock was avoided by starting the smoke test in a clean checkout.
- Initial lint lacked a tests directory. After adding the suites the command passed. Node with the tsx import hook avoided an IPC permission error.
- All first browser attempts stopped before rendering because the system launcher lacked its binary. Tests were repeated with a separate Chromium binary. Final results above supersede those attempts.
- Desktop and mobile screenshot review identified a floating button over lifestyle content. Moving the action into the navigation bar resolved that overlap. The final phone screenshot and a generated print document were reviewed. Visual checks are samples.
- Not Tested — physical printer, full browser process restart, storage exhaustion, cross-time-zone travel, every chart value and all input combinations. Reload persistence was tested. Long-term retention depends on browser policy.

## Assignment self-review
| Rubric | Status and evidence |
|---|---|
| PRD (40) | Nine numbered topics, named population, three scenarios, page mapping, priorities and acceptance checks present. F12 is explicitly outstanding. |
| Website (45) | Four navigable sections, responsive UI, persistent editing and analysis verified locally. Required public Vercel deployment remains unmet. |
| AI report (15) | Tools, tasks, four prompt excerpts, user decisions, generated changes, actual errors and recovery described. Final deployment link is outstanding. |
| Submission | PDFs, source, README and local verification available. Both remote links and signed-out verification are pending. |

No numerical grade is assigned.
