export type CoreStatus = 'confirmed' | 'draft' | 'unconfirmed' | 'needs_verification' | 'approved' | 'historical' | 'archived';
export type PrivacyLevel = 'private' | 'restricted' | 'general_workspace';
export type SourceType =
  | 'cam_direct_statement' | 'uploaded_knowledge_base' | 'professor_announcement'
  | 'assignment_instructions' | 'advisor_communication' | 'mcgraw_hill_connect'
  | 'smartbook_correction' | 'uploaded_screenshot' | 'uploaded_file'
  | 'assistant_summary' | 'assistant_draft' | 'historical_planning_record';

export interface BaseRecord {
  id: string; createdAt: string; updatedAt: string; version: number;
  privacy: PrivacyLevel; archived: boolean; userEdited?: boolean;
  importedSection?: string; sourceId?: string;
}
export interface SourceRecord extends BaseRecord { type: SourceType; title: string; sourceDate?: string; exactWording: boolean; notes?: string; }
export interface CourseRecord extends BaseRecord {
  code: string; displayTitle: string; officialTitle?: string; term: string;
  status: 'planned' | 'enrolled' | 'in_progress' | 'completed' | 'dropped' | 'needs_verification' | 'archived';
  credits?: number; instructor?: string; instructorEmail?: string; format?: string;
  warning?: string;
}
export interface AssignmentRecord extends BaseRecord {
  courseId: string; title: string; type?: string; description?: string;
  status: 'not_started' | 'in_progress' | 'completed' | 'needs_verification' | 'archived';
  submissionStatus: 'not_submitted' | 'unconfirmed' | 'submitted' | 'not_required';
  gradeStatus: 'unknown' | 'ungraded' | 'graded'; gradeValue?: string;
  dueAt?: string; initialPostDueAt?: string; responseDueAt?: string; draftContent?: string;
}
export interface CalendarEventRecord extends BaseRecord {
  title: string; eventType: 'assignment' | 'discussion_initial' | 'discussion_response' | 'exam' | 'course_date' | 'academic_reminder' | 'personal_academic';
  courseId?: string; assignmentId?: string; startAt: string; endAt?: string; allDay?: boolean; description?: string;
}
export interface ImportedKnowledgeRecord extends BaseRecord {
  kind: 'course' | 'assignment' | 'date' | 'status' | 'source' | 'missing_information' | 'com100_content';
  title: string; content: string; coreStatus: CoreStatus; accepted: boolean; section: string; unconfirmedSubmission?: boolean;
}
export interface MissingInformationRecord extends BaseRecord { title: string; courseId?: string; status: 'open' | 'uploaded' | 'confirmed' | 'not_applicable' | 'archived'; details?: string; }
export interface PrivateImportRecord extends BaseRecord { filename: string; mimeType: string; content: string; sha256: string; importedAt: string; classification: 'private_knowledge_base'; }
export interface AppSetting extends BaseRecord { key: string; value: unknown; }
export interface ChangeLogRecord extends BaseRecord { action: string; entityType: string; entityId?: string; details?: string; }
export interface BackupManifest extends BaseRecord { kind: 'structured_data'; includesFileContents: false; schemaVersion: number; exportedAt: string; recordCounts: Record<string, number>; }

export type FileCategory = 'course_material' | 'assignment' | 'announcement' | 'personal_document' | 'submission' | 'other';
export interface FileRecord extends BaseRecord {
  originalFilename: string;
  displayName: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  category: FileCategory;
  description?: string;
  courseId?: string;
  assignmentId?: string;
  currentVersionId: string;
  previewKind: 'image' | 'pdf' | 'text' | 'download_only';
}
export interface FileVersionRecord extends BaseRecord {
  fileId: string;
  versionNumber: number;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  sha256: string;
  data: ArrayBuffer;
  contentAvailable: boolean;
  note?: string;
}
