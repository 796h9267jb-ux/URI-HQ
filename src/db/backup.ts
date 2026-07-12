import { z } from 'zod';
import { CURRENT_SCHEMA_VERSION, db } from './database';

const legacyDataSchema = z.object({
  sources: z.array(z.unknown()), courses: z.array(z.unknown()), assignments: z.array(z.unknown()),
  settings: z.array(z.unknown()), changeLog: z.array(z.unknown()),
});
const backupSchema = z.object({
  format: z.literal('uri-hq-structured-backup'), schemaVersion: z.number().int().positive(),
  exportedAt: z.string(), includesFileContents: z.literal(false),
  data: legacyDataSchema.extend({
    privateImports: z.array(z.unknown()).optional(), calendarEvents: z.array(z.unknown()).optional(),
    importedKnowledge: z.array(z.unknown()).optional(), missingInformation: z.array(z.unknown()).optional(),
    backupManifests: z.array(z.unknown()).optional(),
  }),
});
export type StructuredBackup = z.infer<typeof backupSchema>;
export async function createStructuredBackup(): Promise<StructuredBackup> {
  return { format:'uri-hq-structured-backup', schemaVersion:CURRENT_SCHEMA_VERSION, exportedAt:new Date().toISOString(), includesFileContents:false,
    data:{ sources:await db.sources.toArray(), courses:await db.courses.toArray(), assignments:await db.assignments.toArray(),
      settings:await db.settings.toArray(), changeLog:await db.changeLog.toArray(), privateImports:await db.privateImports.toArray(),
      calendarEvents:await db.calendarEvents.toArray(), importedKnowledge:await db.importedKnowledge.toArray(),
      missingInformation:await db.missingInformation.toArray(), backupManifests:await db.backupManifests.toArray() } };
}
export function validateStructuredBackup(input: unknown): StructuredBackup { return backupSchema.parse(input); }
export async function restoreStructuredBackup(input: unknown) {
  const backup=validateStructuredBackup(input); const d=backup.data;
  await db.transaction('rw', [db.sources,db.courses,db.assignments,db.settings,db.changeLog,db.privateImports,db.calendarEvents,db.importedKnowledge,db.missingInformation,db.backupManifests], async()=>{
    await Promise.all([
      db.sources.bulkPut(d.sources as never[]), db.courses.bulkPut(d.courses as never[]), db.assignments.bulkPut(d.assignments as never[]),
      db.settings.bulkPut(d.settings as never[]), db.changeLog.bulkPut(d.changeLog as never[]),
      d.privateImports?.length?db.privateImports.bulkPut(d.privateImports as never[]):Promise.resolve(),
      d.calendarEvents?.length?db.calendarEvents.bulkPut(d.calendarEvents as never[]):Promise.resolve(),
      d.importedKnowledge?.length?db.importedKnowledge.bulkPut(d.importedKnowledge as never[]):Promise.resolve(),
      d.missingInformation?.length?db.missingInformation.bulkPut(d.missingInformation as never[]):Promise.resolve(),
      d.backupManifests?.length?db.backupManifests.bulkPut(d.backupManifests as never[]):Promise.resolve(),
    ]);
  });
  return backup;
}
