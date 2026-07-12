# Milestone 4 — Files and Reliability

## Storage model

Uploaded file contents are stored as binary `ArrayBuffer` values in IndexedDB. A file has one metadata record and one or more immutable version records. Uploading a new version never overwrites an earlier binary version.

## Privacy defaults

Personal documents and submission files are always private by default. Other categories use the saved default privacy setting, which itself defaults to private.

## Backup separation

- `uri-hq-structured-backup`: includes structured records, file metadata, and file-version metadata. It explicitly sets `includesFileContents: false`.
- `uri-hq-file-content-backup`: includes base64-encoded contents for locally available file versions. It explicitly sets `includesFileContents: true` and is not encrypted.

A structured restore can recreate file records and version history while showing that contents are missing. Importing the separate file-content backup restores those Blobs.

## Preview policy

Images, PDFs, plain text, Markdown, and JSON have local previews. Other types receive a clear preview fallback and remain downloadable.
