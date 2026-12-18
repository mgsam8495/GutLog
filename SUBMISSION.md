# GutLog · Assignment 3

**Course** Introduction to AI Programming  
**Author** Hyeonil Cho  
**Assignment sheet deadline** 2026-12-17  
**GitHub Repository URL** PENDING_GITHUB  
**Vercel Deployment URL** PENDING_VERCEL

## Submission inventory
Submit PRD.pdf, AI_Development_Report.pdf and the two working links. The GitHub repository must contain README.md and the complete source. The package additionally contains the Markdown originals, DEVELOPMENT_LOG.md, TEST_REPORT.md, this checklist, tests, configuration, lockfile and editable LaTeX sources in docs/.

## Product and verification
GutLog combines meal and symptom entry, dated medication checks, daily lifestyle, calendar history, descriptive comparisons, a visit report and local exports. Installation, development smoke test, lint, production build, six unit tests and six production browser tests passed locally. Remote publication and anonymous access are outstanding. See TEST_REPORT.md for exceptions.

## Remaining steps
Use Node 24, Git, GitHub CLI and Python 3. Run commands from the extracted GutLog directory. The archive includes a Git bundle beside the source folder. To preserve the staged history, start from the extraction directory and run the following instead of working in the plain source copy.

```sh
git clone GutLog.bundle GutLog-release
cd GutLog-release
npm install
gh auth login
gh repo create GutLog --public --source=. --remote=origin --push
gh repo view --json url -q .url
npx vercel login
npx vercel --prod
```

Use the intended personal account and project. If the repository name is taken, choose another name. Alternatively, import the pushed repository at https://vercel.com/new using the Next.js preset and the repository root. Use the stable production domain.

1. Open the repository and deployment in a signed-out window. Check all four sections on desktop and mobile, add a synthetic meal and symptom, refresh, export CSV and remove the test records. Ensure that the production domain does not require a Vercel login.
2. In the release directory, run the following with the actual public links. The one-time helper updates Markdown, TeX and PDF copies. It does not test remote access. Start from a clean copy if you need to run it again.

```sh
python -m pip install pymupdf
python docs/release.py https://github.com/OWNER/GutLog https://PROJECT.vercel.app
```

3. Open both PDFs and verify the addresses. Record actual external test results and dates in TEST_REPORT.md and update this checklist. Commit only the updated submission materials.

```sh
git add README.md PRD.md AI_Development_Report.md SUBMISSION.md TEST_REPORT.md docs/*.tex PRD.pdf AI_Development_Report.pdf
git commit -m "Record verified production links and release checks"
git push
```

4. Check the public links again. Submit the updated PDFs and links through the course channel. Confirm late submission arrangements with the instructor if necessary.
