import type { PrivacyLevel } from './models';

export const PRIVATE_BY_DEFAULT_CATEGORIES = [
  'home_location',
  'housing',
  'accessibility',
  'grades',
  'advisor_communications',
  'personal_documents',
  'submission_files',
] as const;

export function defaultPrivacyForCategory(category: string): PrivacyLevel {
  return (PRIVATE_BY_DEFAULT_CATEGORIES as readonly string[]).includes(category)
    ? 'private'
    : 'general_workspace';
}

export function isPublishSafe(record: { privacy: PrivacyLevel }): boolean {
  return record.privacy === 'general_workspace';
}
