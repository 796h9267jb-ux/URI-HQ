import type { CourseRecord, SourceRecord } from '../domain/models';

const now = '2026-07-11T00:00:00.000Z';

export const PUBLIC_SEED_CLASSIFICATION = {
  policy: 'Only information safe for a public repository may appear here.',
  excluded: [
    'home location details',
    'housing details',
    'accessibility information',
    'grades',
    'advisor communications',
    'personal documents',
    'submission files',
  ],
} as const;

export const publicSources: SourceRecord[] = [
  {
    id: 'source-public-product-spec',
    type: 'assistant_summary',
    title: 'Locked Phase 1 Product Specification',
    exactWording: false,
    privacy: 'general_workspace',
    archived: false,
    createdAt: now,
    updatedAt: now,
    version: 1,
  },
];

export const publicCourses: CourseRecord[] = [
  {
    id: 'course-com100-summer-2026',
    code: 'COM 100',
    displayTitle: 'COM 100',
    term: 'Summer 2026',
    status: 'in_progress',
    sourceId: 'source-public-product-spec',
    privacy: 'general_workspace',
    archived: false,
    createdAt: now,
    updatedAt: now,
    version: 1,
  },
];
