import { describe, expect, it } from 'vitest';
import { validateStructuredBackup } from '../db/backup';

describe('structured backups', () => {
  it('explicitly excludes uploaded file contents', () => {
    const backup = validateStructuredBackup({
      format: 'uri-hq-structured-backup',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      includesFileContents: false,
      data: { sources: [], courses: [], assignments: [], settings: [], changeLog: [] },
    });
    expect(backup.includesFileContents).toBe(false);
  });
  it('rejects a backup that claims included file contents', () => {
    expect(() => validateStructuredBackup({
      format: 'uri-hq-structured-backup', schemaVersion: 1, exportedAt: 'x', includesFileContents: true,
      data: { sources: [], courses: [], assignments: [], settings: [], changeLog: [] },
    })).toThrow();
  });
});
