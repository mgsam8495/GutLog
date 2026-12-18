# GutLog · Assignment 3

**Course** Introduction to AI Programming  
**Author** Hyeonil Cho  
**Assignment sheet deadline** 2026-12-17  
**GitHub Repository URL** https://github.com/mgsam8495/GutLog  
**Vercel Deployment URL** PENDING_VERCEL

## Submission inventory
Submit PRD.pdf, AI_Development_Report.pdf and the two working links. The GitHub repository must contain README.md and the complete source. The package additionally contains the Markdown originals, DEVELOPMENT_LOG.md, TEST_REPORT.md, this checklist, tests, configuration, lockfile and editable LaTeX sources in docs/.

## Product and verification
GutLog combines meal and symptom entry, dated medication checks, daily lifestyle, calendar history, descriptive comparisons, a visit report and local exports. Installation, development smoke test, lint, production build, six unit tests and six production browser tests passed locally. Vercel publication and anonymous access checks are outstanding. See TEST_REPORT.md for exceptions.

## Remaining steps
Import [GutLog](https://github.com/mgsam8495/GutLog) at https://vercel.com/new with the Next.js preset. Leave the root directory unchanged.

1. Open the production domain in a signed-out window. Check all four sections, enter synthetic data, refresh and export a CSV.
2. Clone this repository and run the commands below with the actual production URL. The helper updates Markdown, TeX and PDF copies. It does not test remote access.

```sh
git clone https://github.com/mgsam8495/GutLog.git
cd GutLog
python -m pip install pymupdf
python docs/release.py https://github.com/mgsam8495/GutLog https://PROJECT.vercel.app
```

3. Review both PDFs. Update the deployment status in TEST_REPORT.md and this checklist. Commit the reviewed files and push to GitHub.
4. Submit both PDFs and the two working links through the course channel.
