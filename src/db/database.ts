import Dexie, { type EntityTable } from 'dexie';
import type { AppSetting, AssignmentRecord, BackupManifest, CalendarEventRecord, ChangeLogRecord, CourseRecord, FileRecord, FileVersionRecord, ImportedKnowledgeRecord, MissingInformationRecord, PrivateImportRecord, SourceRecord } from '../domain/models';
export const CURRENT_SCHEMA_VERSION = 3;
export class UriHqDatabase extends Dexie {
  sources!: EntityTable<SourceRecord, 'id'>; courses!: EntityTable<CourseRecord, 'id'>;
  assignments!: EntityTable<AssignmentRecord, 'id'>; privateImports!: EntityTable<PrivateImportRecord, 'id'>;
  settings!: EntityTable<AppSetting, 'id'>; changeLog!: EntityTable<ChangeLogRecord, 'id'>;
  backupManifests!: EntityTable<BackupManifest, 'id'>; calendarEvents!: EntityTable<CalendarEventRecord, 'id'>;
  importedKnowledge!: EntityTable<ImportedKnowledgeRecord, 'id'>; missingInformation!: EntityTable<MissingInformationRecord, 'id'>;
  files!: EntityTable<FileRecord, 'id'>; fileVersions!: EntityTable<FileVersionRecord, 'id'>;
  constructor(name='uri-hq') {
    super(name);
    this.version(1).stores({
      sources:'id, type, privacy, archived, updatedAt', courses:'id, code, term, status, privacy, archived, updatedAt',
      assignments:'id, courseId, status, submissionStatus, gradeStatus, privacy, archived, dueAt, updatedAt',
      privateImports:'id, filename, classification, privacy, importedAt, sha256', settings:'id, key, privacy, updatedAt',
      changeLog:'id, action, entityType, entityId, createdAt', backupManifests:'id, kind, schemaVersion, exportedAt'
    });
    this.version(2).stores({
      sources:'id, type, privacy, archived, updatedAt', courses:'id, code, term, status, privacy, archived, updatedAt',
      assignments:'id, courseId, status, submissionStatus, gradeStatus, privacy, archived, dueAt, initialPostDueAt, responseDueAt, updatedAt',
      privateImports:'id, filename, classification, privacy, importedAt, sha256', settings:'id, key, privacy, updatedAt',
      changeLog:'id, action, entityType, entityId, createdAt', backupManifests:'id, kind, schemaVersion, exportedAt',
      calendarEvents:'id, eventType, courseId, assignmentId, startAt, privacy, archived, updatedAt',
      importedKnowledge:'id, kind, coreStatus, accepted, section, privacy, archived, updatedAt',
      missingInformation:'id, courseId, status, privacy, archived, updatedAt'
    }).upgrade(async tx => {
      await tx.table('settings').put({id:'schema-version', key:'schemaVersion', value:2, createdAt:new Date().toISOString(), updatedAt:new Date().toISOString(), version:1, privacy:'private', archived:false});
    });
    this.version(3).stores({
      sources:'id, type, privacy, archived, updatedAt', courses:'id, code, term, status, privacy, archived, updatedAt',
      assignments:'id, courseId, status, submissionStatus, gradeStatus, privacy, archived, dueAt, initialPostDueAt, responseDueAt, updatedAt',
      privateImports:'id, filename, classification, privacy, importedAt, sha256', settings:'id, key, privacy, updatedAt',
      changeLog:'id, action, entityType, entityId, createdAt', backupManifests:'id, kind, schemaVersion, exportedAt',
      calendarEvents:'id, eventType, courseId, assignmentId, startAt, privacy, archived, updatedAt',
      importedKnowledge:'id, kind, coreStatus, accepted, section, privacy, archived, updatedAt',
      missingInformation:'id, courseId, status, privacy, archived, updatedAt',
      files:'id, displayName, originalFilename, category, courseId, assignmentId, privacy, archived, sha256, updatedAt',
      fileVersions:'id, fileId, versionNumber, sha256, privacy, archived, createdAt'
    }).upgrade(async tx => {
      const t=new Date().toISOString();
      await tx.table('settings').put({id:'schema-version', key:'schemaVersion', value:3, createdAt:t, updatedAt:t, version:2, privacy:'private', archived:false});
    });
  }
}
export const db = new UriHqDatabase();
