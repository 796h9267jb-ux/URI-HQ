export type CoreStatus = 'confirmed' | 'draft' | 'needs_verification' | 'approved' | 'archived';
export type PrivacyLevel = 'private' | 'restricted' | 'general_workspace';
export type SourceType =
  | 'cam_direct_statement'
  | 'uploaded_knowledge_base'
  | 'professor_announcement'
  | 'assignment_instructions'
  | 'advisor_communication'
  | 'mcgraw_hill_connect'
  | 'smartbook_correction'
  | 'uploaded_screenshot'
  | 'uploaded_file'
  | 'assistant_summary'
  | 'assistant_draft'
  | 'historical_planning_record';

export interface BaseRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  version: number;
  privacy: PrivacyLevel;
  archived: boolean;
}

export interface SourceRecord extends BaseRecord {
  type: SourceType;
  title: string;
  sourceDate?: string;
  exactWording: boolean;
  notes?: string;
}

export interface CourseRecord extends BaseRecord {
  code: string;
  displayTitle: string;
  officialTitle?: string;
  term: string;
  status: 'planned' | 'enrolled' | 'in_progress' | 'completed' | 'dropped' | 'needs_verification' | 'archived';
  sourceId: string;
}

export interface AssignmentRecord extends BaseRecord {
  courseId: string;
  title: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'needs_verification' | 'archived';
  submissionStatus: 'not_submitted' | 'unconfirmed' | 'submitted' | 'not_required';
  gradeStatus: 'unknown' | 'ungraded' | 'graded';
  dueAt?: string;
  sourceId: string;
}

export interface PrivateImportRecord extends BaseRecord {
  filename: string;
  mimeType: string;
  content: string;
  sha256: string;
  importedAt: string;
  classification: 'private_knowledge_base';
}

export interface AppSetting extends BaseRecord {
  key: string;
  value: unknown;
}

export interface ChangeLogRecord extends BaseRecord {
  action: string;
  entityType: string;
  entityId?: string;
  details?: string;
}

export interface BackupManifest extends BaseRecord {
  kind: 'structured_data';
  includesFileContents: false;
  schemaVersion: number;
  exportedAt: string;
  recordCounts: Record<string, number>;
}
