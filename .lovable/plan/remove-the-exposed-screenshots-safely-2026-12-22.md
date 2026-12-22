# Remove the exposed screenshots safely

## What I confirmed
- Three screenshots are stored with the project's code: `tmp/debug/image-284.png`, `image-285.png` and `image-286.png`, added on 5 March 2026.
- Nothing in the app, the emails or the tests uses them, so removing them cannot change how the site works.
- They are not reachable through the website address itself; the exposure is through downloading the code.
- No other screenshots, spreadsheets or documents are stored outside the app's own picture folders.

## What I will do
1. Delete the three screenshots and the `tmp/debug` folder from the project.
2. Add a safety check that fails if any file is ever stored under `tmp/` again, or if a screenshot, spreadsheet, PDF or document appears outside the app's own picture folders.
3. Run the existing tests and open the home page, a registration page and the staff sign-in page to confirm everything still works.

## What will not change
- No page, form, email, payment, booking or staff screen is touched.
- No database change.

## What this does not fix, and needs you
- Earlier saved versions of the code still contain the screenshots. I cannot erase past versions from here, so anyone who can still download the code history can reach them.
- I could not check who is able to download the code. Please set the project to private in Project Settings, and if it is connected to GitHub, make that repository private too. Tell me if it is on GitHub and I will give the exact steps for wiping the pictures from its history.
- Because the code could be downloaded without signing in, treat the names, phone numbers and emails in those three screenshots as already seen by others. I will list which booking screens they show so you can decide whom to inform.

## Technical details
- `git rm` the three files; no source file imports them (searched the whole project).
- New test `scripts/tests/no-private-captures.test.ts` reading `git ls-files`: fails on any path under `tmp/` and on `png/jpg/jpeg/webp/pdf/csv/xlsx/docx` outside `public/` and `src/`.
- `.gitignore` is managed by the platform, so the guard is a test rather than an ignore rule.
- History is not rewritten; commit `fa32473` keeps the blobs until the hosting side purges them.
