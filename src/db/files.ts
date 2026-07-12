import { db } from './database';
import type { FileCategory, FileRecord, FileVersionRecord, PrivacyLevel } from '../domain/models';
import { announceSave } from './saveState';
import { log } from './repository';

const now=()=>new Date().toISOString();
export async function sha256File(file:Blob){const bytes=await file.arrayBuffer();const digest=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');}
export function previewKind(mime:string):FileRecord['previewKind']{if(mime.startsWith('image/'))return'image';if(mime==='application/pdf')return'pdf';if(mime.startsWith('text/')||mime==='application/json')return'text';return'download_only';}
export async function defaultFilePrivacy(category:FileCategory):Promise<PrivacyLevel>{const setting=await db.settings.where('key').equals('defaultPrivacy').first();if(category==='personal_document'||category==='submission')return'private';return (setting?.value as PrivacyLevel)||'private';}
export async function uploadLocalFile(input:{file:File;displayName?:string;category:FileCategory;description?:string;courseId?:string;assignmentId?:string;privacy?:PrivacyLevel}){
  announceSave('saving');
  try{
    const hash=await sha256File(input.file); const duplicate=await db.files.where('sha256').equals(hash).and(r=>!r.archived).first();
    if(duplicate)return {record:duplicate,duplicate:true};
    const t=now();const fileId=crypto.randomUUID();const versionId=crypto.randomUUID();const privacy=input.privacy||await defaultFilePrivacy(input.category);
    const record:FileRecord={id:fileId,originalFilename:input.file.name,displayName:input.displayName||input.file.name,mimeType:input.file.type||'application/octet-stream',sizeBytes:input.file.size,sha256:hash,category:input.category,description:input.description,courseId:input.courseId,assignmentId:input.assignmentId,currentVersionId:versionId,previewKind:previewKind(input.file.type),privacy,archived:false,createdAt:t,updatedAt:t,version:1,userEdited:true};
    const version:FileVersionRecord={id:versionId,fileId,versionNumber:1,originalFilename:input.file.name,mimeType:record.mimeType,sizeBytes:input.file.size,sha256:hash,data:await input.file.arrayBuffer(),contentAvailable:true,privacy,archived:false,createdAt:t,updatedAt:t,version:1,userEdited:true};
    await db.transaction('rw',[db.files,db.fileVersions],async()=>{await db.files.add(record);await db.fileVersions.add(version)});await log('upload','file',fileId,input.file.name);announceSave('saved');return {record,duplicate:false};
  }catch(error){announceSave('error');throw error}
}
export async function addFileVersion(fileId:string,file:File,note?:string){announceSave('saving');try{const record=await db.files.get(fileId);if(!record)throw new Error('File record not found.');const hash=await sha256File(file);const existing=await db.fileVersions.where('fileId').equals(fileId).and(v=>v.sha256===hash).first();if(existing)return {record,duplicate:true};const versions=await db.fileVersions.where('fileId').equals(fileId).toArray();const t=now();const versionId=crypto.randomUUID();const version:FileVersionRecord={id:versionId,fileId,versionNumber:Math.max(0,...versions.map(v=>v.versionNumber))+1,originalFilename:file.name,mimeType:file.type||'application/octet-stream',sizeBytes:file.size,sha256:hash,data:await file.arrayBuffer(),contentAvailable:true,note,privacy:record.privacy,archived:false,createdAt:t,updatedAt:t,version:1,userEdited:true};const next={...record,originalFilename:file.name,mimeType:version.mimeType,sizeBytes:file.size,sha256:hash,currentVersionId:versionId,previewKind:previewKind(file.type),updatedAt:t,version:record.version+1,userEdited:true};await db.transaction('rw',[db.files,db.fileVersions],async()=>{await db.fileVersions.add(version);await db.files.put(next)});await log('new_version','file',fileId,`Version ${version.versionNumber}`);announceSave('saved');return {record:next,duplicate:false};}catch(error){announceSave('error');throw error}}
export async function updateFileMetadata(record:FileRecord){announceSave('saving');try{await db.files.put({...record,updatedAt:now(),version:record.version+1,userEdited:true});await log('save','file',record.id);announceSave('saved')}catch(error){announceSave('error');throw error}}
export async function archiveFile(id:string,archived=true){const r=await db.files.get(id);if(!r)return;await updateFileMetadata({...r,archived});await log(archived?'archive':'restore','file',id)}
export async function getCurrentVersion(record:FileRecord){return db.fileVersions.get(record.currentVersionId)}
export async function downloadVersion(version:FileVersionRecord,displayName?:string){const blob=new Blob([version.data],{type:version.mimeType});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=displayName||version.originalFilename;a.click();setTimeout(()=>URL.revokeObjectURL(url),0)}
