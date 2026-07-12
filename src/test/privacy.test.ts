import { describe, expect, it } from 'vitest';
import { defaultPrivacyForCategory, isPublishSafe } from '../domain/privacy';

describe('privacy model', () => {
  it.each(['home_location','housing','accessibility','grades','advisor_communications','personal_documents','submission_files'])('%s defaults to private', (category) => {
    expect(defaultPrivacyForCategory(category)).toBe('private');
  });
  it('only general workspace records are publish-safe', () => {
    expect(isPublishSafe({ privacy: 'general_workspace' })).toBe(true);
    expect(isPublishSafe({ privacy: 'private' })).toBe(false);
    expect(isPublishSafe({ privacy: 'restricted' })).toBe(false);
  });
});
