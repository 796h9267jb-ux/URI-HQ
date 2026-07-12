# Backup formats

URI HQ uses two deliberately separate backup formats.

## Structured-data backup

Format: `uri-hq-structured-backup`

Includes application records, settings, private knowledge-base imports, file metadata, and file-version metadata. It does **not** include uploaded file Blob contents and always declares `includesFileContents: false`.

## File-content backup

Format: `uri-hq-file-content-backup`

Includes the uploaded contents for locally available file versions as base64 data and declares `includesFileContents: true`. This export can be large and is not encrypted.

Both formats are validated before import. Importing either format uses additive `put` operations and does not clear the database.
