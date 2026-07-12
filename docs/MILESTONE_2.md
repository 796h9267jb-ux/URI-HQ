# Milestone 2 — Core Academic Pages

Implemented on top of the Milestone 1 restore point `39b558d` without deleting or resetting the IndexedDB schema.

## Included

- Deterministic, local-only Markdown knowledge-base parser
- Preview/edit/accept/skip import workflow
- Original Markdown preservation as a private IndexedDB source
- Import history with archive and restore
- Private materialization of courses, assignments, deadlines, and calendar events
- Dashboard
- Courses
- Assignments
- Calendar
- Global Search
- Settings
- Structured backup expansion with Milestone 1 compatibility
- IndexedDB version 2 additive migration
- Responsive desktop and mobile application shell

## Privacy boundary

The public repository contains no course enrollment, assignment completion, submission status, grades, advisor messages, accessibility information, housing details, home-location details, personal documents, or submission files. Personal academic records are generated only after a local private import.
