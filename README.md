# ALCHEConnect

Interactive Student Services Portal for the Front-End Web Development summative assessment (Group 2).

Students can browse fictional campus activities, filter opportunities, register interest, and keep a shortlist. The site is **static HTML, CSS, and JavaScript only**. No backend, database, login, or real booking.

**Design file (Monique):** [Group 2 Figma](https://www.figma.com/design/5v73j3e5qMybVsRP1znXui/Untitled?node-id=0-1&t=Y9ra7msEEpEUGnqn-1)

**Planning docs:** see the [`docs/`](docs/) folder for the assessment brief and the architecture plan. The wireframes are in the Figma file above.

**Submission notes:** [design rationale](docs/design-rationale.md), [test checklist](docs/test-checklist.md), [sources](docs/sources.md), and [contribution evidence](docs/contributions.md).

## Submission links

- [Submission file (Google Drive)](https://drive.google.com/file/d/17QBEQQlF1bRtzwDDF2YU27rKiJmCR6fd/view?usp=sharing)
- [Source code repository (GitHub)](https://github.com/kofiannan06/alcheconnect-group-4)

## Run locally

Open the project with the **Live Server** extension and serve `index.html`.

The website runs with HTML, CSS, and browser JavaScript. No package installation or build step is required.

## Team roles

| Person | Role | Focus |
| --- | --- | --- |
| **Emmanuel** | Workflow management | Repo architecture, issues, branch names, PR process. Merges feature PRs into `develop` |
| **Yash** | Operations | Meeting dates, follow-ups, keeping people unblocked |
| **Monique** | Design coordination | Figma, assets, visual questions |
| **Kofi** | Team lead | Merges final `develop` into `main` when ready for release |

Anyone can claim open issues. Creating the branch on GitHub is how you claim work (details below).

## Why this setup

### Separate CSS per page (JS only when needed)

Stylesheets are split per page. Shared scripts now live in `js/`.

- Two people can build different pages at the same time without colliding in one stylesheet.
- Each issue has a clear file list, so review stays focused.
- Visual consistency comes from the Figma file Monique maintains.
- Not every page needs JavaScript. Add a script only when a JS issue asks for it.
- When JS work starts, the issue may use a page-specific file or a single `main.js`. Follow the issue instead of assuming one pattern up front.

### UI first, then JavaScript

1. HTML + CSS for each page from Figma (include responsiveness while you build).
2. JavaScript later, where an issue needs it (search, shortlist, validation, and the rest).

Figma is already designed, so shipping markup and styles first gives us real pages to review. How each person structures a page is up to them, as long as it matches Figma and stays accessible.

### Docs in `docs/`

Keeps the repo root clean for the site folders. Assessors and teammates find the brief and planning material in one place.

### Claim work by creating the branch on GitHub

Creating the branch **on GitHub** (not only on your laptop) is the public signal that you started the issue. If branches only exist locally, someone can finish quietly and nobody knows the issue was taken. The name at the end of the branch shows who owns it without opening the issue every time.

### `develop` vs `main`

- **`develop`:** where feature PRs land while we build.
- **`main`:** cleaner line for what we deploy and submit.
- Open a PR into `develop`. Do not merge it yourself.
- **Emmanuel** merges feature PRs into `develop`.
- **Kofi** merges final `develop` into `main` when the team is ready for release.

### Commented HTML and CSS

Group project. The starter files use comments as the checklist for what to build. As you replace comments with real markup and styles, leave short comments on major sections so review and the walkthrough video stay easy.

## How we work (process)

### 1. Find an open issue

UI issues are one page each. Read the issue before you start.

### 2. Claim it by creating the branch on GitHub

Do **not** create the branch from your laptop first.

On the issue page (or via the GitHub branch UI linked to that issue), create a branch from **`develop`** using this name pattern:

```text
<issue-number>-<short-slug>-<your-name>
```

Examples:

```text
3-home-page-ui-emmanuel
4-explore-page-ui-monique
```

Rules:

- Single hyphens only (no double hyphens).
- Issue number ties the branch to the ticket.
- Slug says what the work is.
- Your name at the end shows who is on it.
- Creating that branch **is** the claim signal.

Then pull that branch locally and work.

### 3. Commit style

Short conventional commits. No AI co-author lines.

```text
feat: add home page layout
fix: correct explore filter spacing
docs: update readme team roles
style: align register form fields
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.

### 4. Open a PR into `develop`

- Title should match the issue (for example `Home page UI`).
- In the PR body, include this line so GitHub links and can auto-close the issue:

```text
Closes #<issue-number>
```

Why: GitHub links the PR to the issue automatically. When the PR merges, the issue can close itself. Less chasing for Yash, fewer missed tickets.

PR checklist to include:

- [ ] Matches Figma for this page
- [ ] Responsive at mobile and desktop widths
- [ ] HTML and CSS comments are in place on major sections
- [ ] No unrelated files
- [ ] Screenshots: desktop + mobile

### 5. Who merges what

Do not merge your own PR.

- **Emmanuel** merges feature PRs into `develop`.
- **Kofi** merges final `develop` into `main` for release.
- Do not push feature work straight to `main`.

## Project structure

```text
index.html, explore.html, activity.html, register.html, saved.html, about.html
css/                  One finished stylesheet per page
js/                   Page behaviour and the shared activity catalogue
assets/images/        Icons, activity photos, and team portraits
docs/                 Assessment and planning documents
```

`css/` and `js/` each have a README with folder-specific notes. The stylesheets and scripts are the current page implementations.

## AI use acknowledgement

Permitted with acknowledgement for this module. When we use AI tools, record here:

- What it was used for
- What we kept or changed after review

Fill this in as work progresses. Everyone must understand and be able to explain the code they submit.

### Issue #7 — shared activity data

- **Use:** Drafted `js/data.js` from the existing Explore activity information and checked record consistency and ID lookup. A coding assistant prepared the first catalogue draft and the activity details page; both were reviewed before they were kept. The source files no longer name that tool.
- **Retained for review:** Seven fictional activity records (six browse cards and one featured event), derived category options, and a shared lookup helper. Added commitment, beginner-friendly, badge, recommendation, and featured fields following PR review. Expanded descriptions, preparation notes, and the proposed 2027 dates remain subject to team review.

### Issues #10 and #11 — activity details and shortlist

- **Use:** Connected activity details and related cards to the shared catalogue, and implemented saved activity IDs across Explore, Details, and My activities.
- **Retained after review:** ID-based links, same-page not-found handling, safe text rendering, persistent add/remove controls, live counts, empty-state and keyboard-focus handling, and storage error feedback. Browser checks cover these features. Only catalogue IDs are stored; personal form values are never persisted.

### Issue #15 — calendar downloads

- **Use:** Added single-activity calendar downloads to Details and My activities, with date validation, safe calendar text, and download feedback.
- **Retained after review:** Download controls, calendar-file generation, and strict schedule checks. Browser checks cover these features. Weekly activities export their next listed occurrence only. The catalogue has no named time zone, so exports preserve its campus-local clock times and prompt users to check their calendar's time zone.

## Licence / coursework note

Coursework submission for Group 2. Activity data is fictional. Do not collect real student personal data beyond local demo form values.
