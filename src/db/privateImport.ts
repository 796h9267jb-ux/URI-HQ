import { db } from './database';
import type { CoreStatus, ImportedKnowledgeRecord, PrivateImportRecord } from '../domain/models';
import { syncAssignmentEvents, log } from './repository';

export interface ImportPreviewItem extends ImportedKnowledgeRecord { decision:'accept'|'skip' }
export interface PreviewResult { content:string; sha256:string; items:ImportPreviewItem[]; validation:{valid:boolean;signals:string[];warning?:string} }

function statusFrom(text:string):CoreStatus{
  const x=text.toUpperCase();
  if(x.includes('ARCHIVED')||x.includes('HISTORICAL'))return'historical';
  if(x.includes('DRAFT'))return'draft';
  if(x.includes('UNCONFIRMED')||x.includes('NOT EXPLICITLY CONFIRMED')||x.includes('NOT CONFIRMED'))return'unconfirmed';
  if(x.includes('APPROVED FOR WEBSITE'))return'approved';
  if(x.includes('CONFIRMED')||x.includes('COMPLETE'))return'confirmed';
  if(x.includes('NEEDS')||x.includes('VERIFY')||x.includes('UNKNOWN')||x.includes('MISSING'))return'needs_verification';
  return'needs_verification';
}
function kindFrom(section:string,line:string):ImportedKnowledgeRecord['kind']{
  const x=(section+' '+line).toLowerCase();
  if(x.includes('missing')||x.includes('unknown'))return'missing_information';
  if(x.includes('assignment')||x.includes('midterm')||x.includes('smartbook'))return'assignment';
  if(x.includes('course'))return'course';
  if(x.includes('com 100')||x.includes('chapter')||x.includes('communication')||x.includes('speech')||x.includes('perception')||x.includes('small group'))return'com100_content';
  if(/2026|due|date/.test(x))return'date';
  return'source';
}
function cleanMarkdown(value:string){
  return value
    .replace(/^[-*]\s+/,'')
    .replace(/^\d+\.\s+/,'')
    .replace(/^>\s?/,'')
    .replace(/\*\*/g,'')
    .trim();
}
function titleFor(content:string,subsection:string){
  if(content.includes('\n') && subsection && subsection !== 'Document') return subsection.slice(0,120);
  const first=content.split(/\s*[—|]\s*|[.!?\n]/)[0].trim();
  return first.slice(0,120)||(subsection||'Imported knowledge record').slice(0,120);
}
function shouldKeep(text:string,section:string){
  if(text.length<4)return false;
  if(/^\|?\s*-{3,}/.test(text))return false;
  if(/^(Field|Label|Term|Status)\s*[—|]/i.test(text))return false;
  if(/^Table of Contents$/i.test(section))return false;
  return true;
}
function makeItem(content:string,section:string,subsection:string,importId:string,index:number):ImportPreviewItem{
  const cleaned=cleanMarkdown(content);
  const coreStatus=statusFrom(`${subsection} ${cleaned}`);
  return {
    id:`import-${importId}-${index}`,
    kind:kindFrom(`${section} ${subsection}`,cleaned),
    title:titleFor(cleaned,subsection),
    content:cleaned,
    coreStatus,
    unconfirmedSubmission:/UNCONFIRMED|NOT EXPLICITLY CONFIRMED|NOT CONFIRMED/i.test(cleaned),
    accepted:true,
    decision:'accept',
    section,
    importedSection:subsection && subsection!==section?`${section} > ${subsection}`:section,
    sourceId:`source-${importId}`,
    privacy:'private',
    archived:false,
    createdAt:new Date().toISOString(),
    updatedAt:new Date().toISOString(),
    version:1,
  };
}

export function validateKnowledgeBaseContent(content:string){
  const checks:[string,RegExp][]=[
    ['URI HQ title',/URI HQ MASTER KNOWLEDGE BASE/i],
    ['Cam Bowman',/Cam Bowman/i],
    ['COM 100',/COM 100/i],
    ['Missing information',/Missing \/ Unknown Information/i],
    ['Website requirements',/Website\/App Requirements/i]
  ];
  const signals=checks.filter(([,r])=>r.test(content)).map(([n])=>n);
  return {valid:signals.length>=3,signals,warning:signals.length>=3?undefined:'This file does not strongly match the URI HQ knowledge-base format.'};
}

/** Deterministic local Markdown parser. It never sends content outside the browser. */
export function parseKnowledgeBase(content:string, importId='preview'):ImportPreviewItem[]{
  const lines=content.split(/\r?\n/);
  let section='Document';
  let subsection='Document';
  let inFence=false;
  let fence:string[]=[];
  let paragraph:string[]=[];
  const out:ImportPreviewItem[]=[];
  let n=0;

  const push=(raw:string)=>{
    const text=raw.trim();
    if(!shouldKeep(text,section))return;
    out.push(makeItem(text,section,subsection,importId,n++));
  };
  const flushParagraph=()=>{
    if(paragraph.length){push(paragraph.join(' '));paragraph=[];}
  };
  const flushFence=()=>{
    if(fence.length){push(fence.join('\n'));fence=[];}
  };

  for(const raw of lines){
    const line=raw.trimEnd();
    if(line.trim().startsWith('```')){
      if(inFence){flushFence();inFence=false;}else{flushParagraph();inFence=true;}
      continue;
    }
    if(inFence){fence.push(raw);continue;}

    const heading=line.match(/^(#{1,6})\s+(.+)$/);
    if(heading){
      flushParagraph();
      const level=heading[1].length;
      const text=cleanMarkdown(heading[2]);
      if(level<=2){section=text;subsection=text;}else{subsection=text;}
      continue;
    }

    const trimmed=line.trim();
    if(!trimmed){flushParagraph();continue;}
    if(/^\|.*\|$/.test(trimmed)){
      flushParagraph();
      const cells=trimmed.replace(/^\||\|$/g,'').split('|').map(s=>cleanMarkdown(s)).filter(Boolean);
      if(cells.length&& !cells.every(cell=>/^-+$/.test(cell)))push(cells.join(' — '));
      continue;
    }
    if(/^[-*]\s+/.test(trimmed)||/^\d+\.\s+/.test(trimmed)||/^>\s?/.test(trimmed)){
      flushParagraph();push(trimmed);continue;
    }
    paragraph.push(trimmed);
  }
  flushParagraph();flushFence();
  return out.slice(0,1600);
}

export async function previewPrivateKnowledgeBase(file:File):Promise<PreviewResult>{
  const content=await file.text();
  const sha=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(content));
  const sha256=[...new Uint8Array(sha)].map(b=>b.toString(16).padStart(2,'0')).join('');
  return {content,sha256,items:parseKnowledgeBase(content,sha256.slice(0,8)),validation:validateKnowledgeBaseContent(content)};
}
export async function commitPrivateImport(file:File,content:string,sha256:string,items:ImportPreviewItem[]){
  const existing=await db.privateImports.where('sha256').equals(sha256).first();
  if(existing)return {id:existing.id,duplicate:true};
  const t=new Date().toISOString();
  const importId=`private-import-${sha256.slice(0,12)}`;
  const sourceId=`source-${importId}`;
  await db.transaction('rw',db.privateImports,db.sources,db.importedKnowledge,db.missingInformation,async()=>{
    await db.privateImports.add({id:importId,filename:file.name,mimeType:file.type||'text/markdown',content,sha256,importedAt:t,classification:'private_knowledge_base',privacy:'private',archived:false,createdAt:t,updatedAt:t,version:1});
    await db.sources.add({id:sourceId,type:'uploaded_knowledge_base',title:file.name,exactWording:false,notes:'Private local import; original Markdown preserved. Individual records may contain exact wording or structured summaries.',privacy:'private',archived:false,createdAt:t,updatedAt:t,version:1});
    for(const item of items.filter(i=>i.decision==='accept')){
      const stableId=`knowledge-${sha256.slice(0,12)}-${item.id.split('-').pop()}`;
      const existingRecord=await db.importedKnowledge.get(stableId);
      if(existingRecord?.userEdited)continue;
      await db.importedKnowledge.put({...item,id:stableId,accepted:true,sourceId,updatedAt:t});
      if(item.kind==='missing_information')await db.missingInformation.put({id:`missing-${stableId}`,title:item.title,details:item.content,status:'open',courseId:/COM 100/i.test(`${item.section} ${item.content}`)?'course-com100-summer-2026':undefined,sourceId,importedSection:item.importedSection||item.section,privacy:'private',archived:false,createdAt:t,updatedAt:t,version:1});
    }
  });
  const accepted=items.filter(i=>i.decision==='accept');
  await materializeAcceptedRecords(accepted,sourceId);
  await log('private_import','knowledge_base',importId,`${accepted.length} records accepted`);
  return {id:importId,duplicate:false};
}
export async function archivePrivateImport(id:string,archived=true){const item=await db.privateImports.get(id);if(!item)return;await db.privateImports.put({...item,archived,updatedAt:new Date().toISOString(),userEdited:true,version:item.version+1});await log(archived?'archive':'restore','private_import',id);}
export async function listPrivateImports():Promise<PrivateImportRecord[]>{return db.privateImports.orderBy('importedAt').reverse().toArray();}

function parseDateFromText(text:string){
 const match=text.match(/(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),?\s+(2026)(?:\s+at\s+(\d{1,2}):(\d{2})\s*(AM|PM))?/i);
 if(!match)return undefined;
 const value=new Date(`${match[1]} ${match[2]}, ${match[3]} ${match[4]||'11'}:${match[5]||'59'} ${match[6]||'PM'}`);
 return Number.isNaN(value.getTime())?undefined:value.toISOString();
}
function assignmentFromItem(item:ImportPreviewItem,sourceId:string){
 const text=`${item.title} ${item.content}`;let id='';let title='';let type='assignment';
 if(/20 Things introduction/i.test(text)){id='assignment-20-things';title='20 Things introduction'}
 else if(/Replies to classmates for 20 Things|20 Things replies/i.test(text)){id='assignment-20-things-replies';title='20 Things replies'}
 else if(/Chapter 9 SmartBook/i.test(text)){id='assignment-ch9';title='Chapter 9 SmartBook'}
 else if(/Chapter 11 SmartBook/i.test(text)){id='assignment-ch11';title='Chapter 11 SmartBook'}
 else if(/Group Action Plan/i.test(text)){id='assignment-group-action';title='Group Action Plan'}
 else if(/Midterm Exam/i.test(text)){id='assignment-midterm';title='Midterm Exam';type='exam'}
 else if(/Audience Analysis initial post/i.test(text)){id='assignment-audience';title='Audience Analysis';type='discussion'}
 else if(/Audience Analysis responses/i.test(text)){id='assignment-audience-responses';title='Audience Analysis responses';type='discussion'}
 if(!id)return undefined;
 const completed=/Chapter 9|Chapter 11|Midterm/i.test(title);
 const now=new Date().toISOString();
 const parsedDate=parseDateFromText(text);
 const deadlineFields=id==='assignment-audience'?{initialPostDueAt:parsedDate}:id==='assignment-audience-responses'?{responseDueAt:parsedDate}:{dueAt:parsedDate};
 return {id,courseId:'course-com100-summer-2026',title,type,status:completed?'completed' as const:item.coreStatus==='needs_verification'?'needs_verification' as const:'in_progress' as const,submissionStatus:completed?'submitted' as const:'unconfirmed' as const,gradeStatus:'unknown' as const,...deadlineFields,sourceId,privacy:'private' as const,archived:false,createdAt:now,updatedAt:now,version:1,importedSection:item.importedSection||item.section};
}
async function materializeAcceptedRecords(items:ImportPreviewItem[],sourceId:string){
 const now=new Date().toISOString();
 const comEvidence=items.find(i=>/Course number.*COM 100|COM 100.*Summer 2026/i.test(i.content));
 if(comEvidence){const existing=await db.courses.get('course-com100-summer-2026');if(!existing||!existing.userEdited)await db.courses.put({id:'course-com100-summer-2026',code:'COM 100',displayTitle:'COM 100',term:'Summer 2026',status:'in_progress',format:'Online asynchronous',instructor:'Julia DeGiovanni',instructorEmail:'jdegiovanni@uri.edu',sourceId,privacy:'private',archived:false,createdAt:existing?.createdAt||now,updatedAt:now,version:(existing?.version||0)+1,importedSection:comEvidence.importedSection||comEvidence.section})}
 const fallCodes=new Set<string>();const historicalCodes=new Set<string>();
 for(const item of items){for(const code of item.content.match(/\b[A-Z]{3}\s?\d{3}[A-Z]?\b/g)||[]){const normalized=code.replace(/([A-Z]{3})(\d)/,'$1 $2');if(item.section.includes('Current Fall 2026 Enrollment'))fallCodes.add(normalized);if(/Previous Schedule|Earlier Course Planning|historical/i.test(item.section))historicalCodes.add(normalized)}}
 for(const code of fallCodes){const id=`course-fall-2026-${code.replace(/\s/g,'').toLowerCase()}`;const existing=await db.courses.get(id);if(!existing||!existing.userEdited)await db.courses.put({id,code,displayTitle:code,term:'Fall 2026',status:'planned',warning:code==='COM 100'?'Possible duplicate of Summer 2026 COM 100; needs verification.':undefined,sourceId,privacy:'private',archived:false,createdAt:existing?.createdAt||now,updatedAt:now,version:(existing?.version||0)+1,importedSection:'Current Fall 2026 Enrollment'})}
 for(const code of historicalCodes){const id=`course-historical-${code.replace(/\s/g,'').toLowerCase()}`;const existing=await db.courses.get(id);if(!existing||!existing.userEdited)await db.courses.put({id,code,displayTitle:code,term:'Historical planning',status:'archived',sourceId,privacy:'private',archived:true,createdAt:existing?.createdAt||now,updatedAt:now,version:(existing?.version||0)+1,importedSection:'Historical planning'})}
 for(const item of items){const record=assignmentFromItem(item,sourceId);if(!record)continue;const existing=await db.assignments.get(record.id);if(!existing||!existing.userEdited){await db.assignments.put({...record,createdAt:existing?.createdAt||record.createdAt,version:(existing?.version||0)+1});await syncAssignmentEvents(record)}}
}
