import { z } from 'zod';
import { db, CURRENT_SCHEMA_VERSION } from './database';

const entrySchema=z.object({id:z.string(),fileId:z.string(),versionNumber:z.number(),originalFilename:z.string(),mimeType:z.string(),sizeBytes:z.number(),sha256:z.string(),privacy:z.enum(['private','restricted','general_workspace']),archived:z.boolean(),createdAt:z.string(),updatedAt:z.string(),version:z.number(),note:z.string().optional(),base64:z.string()});
const fileBackupSchema=z.object({format:z.literal('uri-hq-file-content-backup'),schemaVersion:z.number().int().positive(),exportedAt:z.string(),includesFileContents:z.literal(true),entries:z.array(entrySchema)});
export type FileContentBackup=z.infer<typeof fileBackupSchema>;
function dataToBase64(data:ArrayBuffer){const bytes=new Uint8Array(data);let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary)}
function base64ToData(base64:string){const binary=atob(base64);const bytes=new Uint8Array(binary.length);for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);return bytes.buffer}
export async function createFileContentBackup():Promise<FileContentBackup>{const versions=await db.fileVersions.filter(v=>v.contentAvailable!==false).toArray();return{format:'uri-hq-file-content-backup',schemaVersion:CURRENT_SCHEMA_VERSION,exportedAt:new Date().toISOString(),includesFileContents:true,entries:await Promise.all(versions.map(async v=>({id:v.id,fileId:v.fileId,versionNumber:v.versionNumber,originalFilename:v.originalFilename,mimeType:v.mimeType,sizeBytes:v.sizeBytes,sha256:v.sha256,privacy:v.privacy,archived:v.archived,createdAt:v.createdAt,updatedAt:v.updatedAt,version:v.version,note:v.note,base64:dataToBase64(v.data)})))}}
export function validateFileContentBackup(input:unknown){return fileBackupSchema.parse(input)}
export async function restoreFileContentBackup(input:unknown){const backup=validateFileContentBackup(input);await db.transaction('rw',[db.fileVersions],async()=>{for(const e of backup.entries)await db.fileVersions.put({...e,data:base64ToData(e.base64),contentAvailable:true,userEdited:true})});return backup}
