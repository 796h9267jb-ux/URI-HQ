import type { SourceRecord } from '../domain/models';
const timestamp='2026-07-11T00:00:00.000Z';
export const publicSources:SourceRecord[]=[{
  id:'source-public-structure', type:'assistant_summary', title:'Publish-safe URI HQ application structure', exactWording:false,
  createdAt:timestamp, updatedAt:timestamp, version:1, privacy:'general_workspace', archived:false,
  notes:'Contains application structure only. Personal academic records are imported privately after launch.'
}];
export const publicCourses=[] as const;
export const PUBLIC_SEED_CLASSIFICATION={
  allowed:['application structure','status definitions','privacy definitions','source definitions'],
  excluded:['course enrollment','assignment completion','submission status','grades','advisor communications','accessibility information','housing details','personal documents','home-location details','submission files']
} as const;
