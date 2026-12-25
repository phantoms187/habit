# Habit — shared development instructions

These rules are for Cursor and ChatGPT/Codex working against the same repository. Read applicable project instructions and current source before changing code.

## Session start

1. Fetch origin and inspect the current branch, uncommitted changes, latest main commit, open PRs and recent diffs. Never discard someone's local changes.
2. Read [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md), [BACKLOG.md](BACKLOG.md), [README.md](README.md) and relevant entries in [REFERENCE-DOCS.md](REFERENCE-DOCS.md). Treat the context as a baseline; code and latest merged PRs take precedence.
3. Confirm the requested feature and check whether work already exists in Cursor or ChatGPT branches. Avoid duplicate work; ask when concurrent edits touch the same area.

## Working rules

- Use a separate task branch based on up-to-date main, with a descriptive `cursor/...` or `chatgpt/...` name; never force-push or directly overwrite main. Open PRs for review, reconcile any overlap and wait for approval before merging unless explicitly instructed otherwise.
- Keep web React components in their existing component-folder structure with styled-components, Jest/Testing Library coverage and Storybook stories where relevant. Preserve the existing npm lockfile and tooling. Match the forest green theme and existing desktop/mobile behaviors rather than replacing the UI wholesale.
- Preserve Rails API contracts and per-user authorization; use migrations for database changes and tests for changed behavior. Never run destructive migrations, resets or production write operations without separate authorization.
- Treat Android as a first-class native client. Verify API contract changes against it and maintain high-contrast e-paper layouts.
- Preserve Clerk configuration and Google Calendar import/sync semantics. Use mocks or isolated test accounts for auth/calendar validation; never expose secrets, tokens, private user data or local Cursor transcripts in this public repository.
- Run appropriate tests/build checks and state what was not run. Review CI and preview results before recommending a merge.

## Handoff

For significant work, update PROJECT_CONTEXT.md with the verified baseline and relevant decisions; add actual remaining features to BACKLOG.md. Don't duplicate source code or versioned product details in context files. Keep PR descriptions concise:

- Task and intended result
- Branch / base / latest commit
- Implementation and tests (including results)
- Remaining work, known risks and any prerequisite manual steps
- Next action and files touched

Before switching assistants, commit and push work on its task branch (after reviewing staged changes for secrets). If work is only local/uncommitted, share a reviewed summary or commit it to a work branch first. In the other environment, fetch and inspect that branch; do not automatically merge it. GitHub synchronizes committed code/documents, not private chat history.
