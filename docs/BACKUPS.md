# Backup Model

Phase 1 distinguishes structured-data backups from file-content backups.

- Structured backup: validated JSON; explicitly sets `includesFileContents: false`.
- Uploaded file contents: handled separately in Milestone 4.
- No encryption claim is made. Current structured backups are plain JSON.
