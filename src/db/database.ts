import Dexie, { type EntityTable } from 'dexie';
import type {
  AppSetting,
  AssignmentRecord,
  BackupManifest,
  ChangeLogRecord,
  CourseRecord,
  PrivateImportRecord,
  SourceRecord,
} from '../domain/models';

export const CURRENT_SCHEMA_VERSION = 1;

export class UriHqDatabase extends Dexie {
  sources!: EntityTable<SourceRecord, 'id'>;
  courses!: EntityTable<CourseRecord, 'id'>;
  assignments!: EntityTable<AssignmentRecord, 'id'>;
  privateImports!: EntityTable<PrivateImportRecord, 'id'>;
  settings!: EntityTable<AppSetting, 'id'>;
  changeLog!: EntityTable<ChangeLogRecord, 'id'>;
  backupManifests!: EntityTable<BackupManifest, 'id'>;

  constructor(name = 'uri-hq') {
    super(name);
    this.version(1).stores({
      sources: 'id, type, privacy, archived, updatedAt',
      courses: 'id, code, term, status, privacy, archived, updatedAt',
      assignments: 'id, courseId, status, submissionStatus, gradeStatus, privacy, archived, dueAt, updatedAt',
      privateImports: 'id, filename, classification, privacy, importedAt, sha256',
      settings: 'id, key, privacy, updatedAt',
      changeLog: 'id, action, entityType, entityId, createdAt',
      backupManifests: 'id, kind, schemaVersion, exportedAt',
    });
  }
}

export const db = new UriHqDatabase();
