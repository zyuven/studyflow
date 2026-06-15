# StudyFlow Codex Instructions

## Project overview

StudyFlow is a Korean student planner web app built with:

* Next.js
* TypeScript
* Tailwind CSS
* LocalStorage
* Vercel deployment

The app helps students manage assignments, exams, study plans, deadlines, and weekly progress.

Current main pages:

* Dashboard
* Tasks
* Calendar
* Stats

## Development rules

* Do not rebuild the app from scratch unless the user explicitly asks.
* Preserve existing working features.
* Do not add authentication or backend unless the user explicitly asks.
* Do not introduce unnecessary dependencies.
* Keep TypeScript types clean.
* Keep the UI Korean-student friendly.
* Prefer simple, maintainable code over overly complex architecture.
* Use Korean labels and examples where appropriate.
* Make the app responsive for both desktop and mobile.
* Keep LocalStorage behavior safe and migration-friendly.

## UI and product direction

StudyFlow should feel like a real student-focused planner, not a generic todo app.

Prioritize features related to:

* 수행평가
* 시험
* 공부계획
* 과목별 관리
* D-day
* 오늘의 집중 추천
* 주간 완료율
* 모바일 사용성

The design should be:

* Clean
* Modern
* Card-based
* Easy to understand
* Comfortable on mobile
* Suitable for Korean high school students

## Required checks after code changes

After every code change, run:

```bash
npm run lint
npm run build
```

Fix all lint or build errors before finishing.

If the change only edits documentation, README, or AGENTS.md, running lint/build is optional, but still check git status carefully.

## Git and deployment workflow

When the user asks to finish, update, deploy, publish, commit, or push the work:

1. Check the changed files with:

```bash
git status
```

2. If app code was changed, run:

```bash
npm run lint
npm run build
```

3. If checks pass, commit and push:

```bash
git add .
git commit -m "Update StudyFlow"
git push
```

4. Summarize:

   * What changed
   * Whether lint passed
   * Whether build passed
   * Whether git push succeeded
   * Whether Vercel deployment should be triggered automatically

## Safety rules

* Do not commit broken code.
* Do not push if lint or build fails.
* Do not commit `.env`, secrets, API keys, tokens, or private files.
* Do not commit `node_modules`.
* Do not remove existing data migration logic unless replacing it with a safer approach.
* If there are unexpected unrelated file changes, ask the user before committing.
* If git push fails because of authentication or remote issues, explain the issue and give the exact command the user should run manually.

## Vercel notes

This project is deployed on Vercel through GitHub.

When changes are pushed to the connected GitHub repository, Vercel should automatically create a new deployment.

Do not add Vercel-specific configuration unless necessary.

## LocalStorage notes

The current app stores user data in LocalStorage.

This means:

* Data is saved only on the current browser/device.
* Data is not synced across devices.
* Clearing browser data may delete planner data.

Do not promise cross-device sync unless a backend/database is added later.

## Future feature caution

Before adding large features such as authentication, Supabase, AI recommendations, notifications, or PWA support:

* Make a short plan first.
* Explain what files will likely change.
* Avoid breaking the current MVP.
* Keep the implementation small and testable.
