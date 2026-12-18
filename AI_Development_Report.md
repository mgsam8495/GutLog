# AI-Assisted Development Report
## 1. AI Tools Used
ChatGPT supported the initial discussion. OpenAI Codex translated the assignment and the product brief into a specification, application, tests and submission documents. The running application uses no AI service. Playwright, Chromium, TypeScript, ESLint and Node supplied execution evidence.

## 2. Tasks Assisted by AI
The planning conversation established a diary for people with recurring bowel symptoms. The user chose a shared entry button, editable timestamps, food categories and a home checklist. Codex wrote the PRD before application code, separated storage from calculations, built four Korean sections and exercised them with synthetic records.

## 3. Representative Prompts
The following Korean excerpts preserve the original instructions. The third excludes a personal medication example from the public copy. The surrounding analysis is in English.

**P1 / ChatGPT / Product choice**  
“대학생에게 필요한 기능을 담은 웹사이트가 뭐가 있을까? 아니면 기존에 만들었던 궤양성 대장염과 같은 환자들을 위한 식단 기록 사이트는 어때”

**P2 / ChatGPT / Entry flow**  
“기록하기 버튼을 누르면 식사, 증상 중에 기록할 수 있게 하고, 현재 시간(수정 가능), 식사 기록이면 뭐 먹었는지(칼로리는 필요없을듯, 비슷한 음식들끼리 같은 카테고리로 묶을 수 있게 했으면 좋겠다. 유제품이나 기름진 음식 같은 거 말이야.), 그리고 증상은 예전에 사용했던 증상 기록 항목을 활용하면 되겠다. 어때? 또 추가할 기능 있을까?”

**P3 / ChatGPT / Medication scope**  
“약물은 먹는 약이 고정되어 있으니까 챙겼는지 체크하기만 하도록 하자. […] 여기에 약을 사용자가 직접 추가할 수 있도록 하자. 나중에 약 데이터베이스를 연동하고 검색해서 찾을 수 있는 기능을 추가하기로 하고, 지금은 그냥 사용자가 임의로 이름으로 약을 추가하는 기능만 넣자고.”

**P4 / Codex / Implementation brief, selected instructions**  
“웹사이트 구현에 착수하기 전에 PRD.md를 먼저 작성해주세요.”  
“식사 기록이 전혀 없는 날을 특정 음식의 미섭취일로 간주하지 마세요.”  
“통계 계산 함수에 대해서는 중복 카테고리, 결측 데이터, 기록이 없는 날짜 등의 테스트 케이스를 반드시 포함해주세요.”

\newpage

## 4. Modifications and Improvements
**User decisions.** The user narrowed the product to self-recording, excluded calorie accounting and deferred accounts, cloud synchronization, medicine lookup and image recognition. The final brief expanded the simple checklist to multiple independent slots and weekdays and required an empty first run.

**Codex implementation.** Each schedule retains its recorded name and effective dates. A check stores the schedule ID, calendar day and actual check timestamp. This lets a later edit preserve earlier checks. For meals, a previously entered name recalls editable tags. Each photo is resized and re-encoded locally.

**Review of generated output.** A mobile screenshot showed the floating entry button over the lifestyle prompt. Codex moved it into the bottom navigation. The visit summary now shows a dash for unanswered tenesmus and condition fields. Opening the shared form uses the device date even while browsing an older day. No manual source edits by the student are claimed.

**Calculation example.** Two meals with the same tag and pain scores of zero and four produce one exposed day with mean two. Another exposed day with a single nine gives a group mean of 5.5. A day without meals enters neither group. The time analysis separately reports matching pairs and unique entries.

## 5. Bugs, Errors, Limitations and Solutions
- The default development server could not enumerate network interfaces in the isolated runtime. Explicit loopback binding allowed local startup.
- The first lint command targeted an empty test directory. Adding the planned test suites resolved the missing path.
- The tsx command attempted to create a blocked IPC pipe. Running Node’s test runner with the tsx import hook avoided that dependency.
- The system Chromium launcher pointed to a missing binary. A separate Chromium executable supplied through CHROMIUM_PATH allowed Playwright to run.
- Storage remains device-specific and unencrypted. JSON backup mitigates loss, but users must protect the file. Synthetic checks do not establish medical validity or performance on every device.

## 6. Final Vercel Deployment URL
Vercel Deployment URL — https://gut-log-seven.vercel.app

GitHub Repository URL — https://github.com/mgsam8495/GutLog

Chrome opened all four sections. In isolated Chromium tests, a synthetic entry survived reload. The runner used curl to fetch public assets after a proxy certificate error. See TEST_REPORT.md for the full test scope.
