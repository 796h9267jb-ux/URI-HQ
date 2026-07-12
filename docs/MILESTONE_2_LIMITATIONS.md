# Milestone 2 Known Limitations

1. The Markdown importer is deterministic and local; it recognizes headings, tables, and bullet records. Unstructured prose remains preserved in the original private Markdown but may not become a separate structured record.
2. Exact extraction is strongest for the approved URI HQ knowledge-base format. Other Markdown files can be previewed but cannot be committed unless the URI HQ validation threshold is met.
3. The complete eight-tab COM 100 page is intentionally not included. It begins only after Milestone 2 approval.
4. Full uploaded-file blobs, previews, version history, and file-content backups remain Milestone 4.
5. IndexedDB remains browser- and device-local. Cross-device synchronization is not included.
6. Structured backups include private Markdown imports and other structured records, but explicitly exclude future uploaded file blobs.
7. The production bundle currently emits a non-failing size optimization notice. Functional correctness is unaffected.
8. Month, week, and agenda calendar views are implemented; drag-and-drop rescheduling is intentionally omitted to avoid accidental deadline changes.
