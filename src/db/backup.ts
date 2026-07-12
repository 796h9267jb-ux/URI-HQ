import { z } from 'zod';
import { CURRENT_SCHEMA_VERSION, db } from './database';

const backupSchema = z.object({
  format: z.literal('uri-hq-structured-backup'),
  schemaVersion: z.number().int().positive(),
  exportedAt: z.string(),
  includesFileContents: z.literal(false),
  data: z.object({
    sources: z.array(z.unknown()),
    courses: z.array(z.unknown()),
    assignments: z.array(z.unknown()),
    settings: z.array(z.unknown()),
    changeLog: z.array(z.unknown()),
  }),
});

export type StructuredBackup = z.infer<typeof backupSchema>;

export async function createStructuredBackup(): Promise<StructuredBackup> {
  return {
    format: 'uri-hq-structured-backup',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    includesFileContents: false,
    data: {
      sources: await db.sources.toArray(),
      courses: await db.courses.toArray(),
      assignments: await db.assignments.toArray(),
      settings: await db.settings.toArray(),
      changeLog: await db.changeLog.toArray(),
    },
  };
}

export function validateStructuredBackup(input: unknown): StructuredBackup {
  return backupSchema.parse(input);
}
