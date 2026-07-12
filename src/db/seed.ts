import { db } from './database';
import { publicCourses, publicSources } from '../data/publicSeed';

export async function importPublicSeed(): Promise<void> {
  await db.transaction('rw', db.sources, db.courses, db.settings, async () => {
    for (const source of publicSources) {
      if (!(await db.sources.get(source.id))) await db.sources.add(source);
    }
    for (const course of publicCourses) {
      if (!(await db.courses.get(course.id))) await db.courses.add(course);
    }
    await db.settings.put({
      id: 'setting-seed-version',
      key: 'seedVersion',
      value: 1,
      privacy: 'private',
      archived: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    });
  });
}
