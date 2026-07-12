import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import type { ImportedKnowledgeRecord, MissingInformationRecord, SourceRecord } from '../../domain/models';
import { Badge, Empty, Modal } from '../../components/common/Ui';
import { announceSave } from '../../db/saveState';
import { log } from '../../db/repository';

const tabs = ['overview','assignments','chapters','smartbook','group-project','announcements','files','missing-information'] as const;
type Tab = (typeof tabs)[number];
const chapterMatchers: Record<string, RegExp> = {
  'Chapter 1': /chapter 1|communication foundations/i,
  'Chapter 3': /chapter 3|perception|identity|image/i,
  'Chapter 9': /chapter 9|small groups/i,
  'Chapter 11': /chapter 11|choosing, developing|researching a topic/i,
};
const correctionMatcher=/correction|wrong|do not|exact connect|risky choice|wrong answer trap|marked wrong|correct course answer/i;
const groupMatcher=/group project|group action plan|audience analysis|average college experience|contract expectations|smart objective|cam’s final draft|professor email draft/i;
const announcementMatcher=/professor.*announcement|midterm announcement|opened at|one attempt|exams tab|50 multiple-choice/i;

function pretty(value:string){return value.replaceAll('_',' ').replaceAll('-',' ').replace(/\b\w/g,letter=>letter.toUpperCase())}
function localDate(value?:string){return value?new Date(value).toLocaleString(): 'Unknown'}
function sourceLabel(record:ImportedKnowledgeRecord){
  if(/exact|correction|connect|smartbook/i.test(`${record.title} ${record.content}`))return 'Preserved course wording';
  if(record.coreStatus==='draft')return 'Draft';
  return 'Structured knowledge-base record';
}

export function Com100Page(){
  const [tab,setTab]=useState<Tab>('overview');
  const [query,setQuery]=useState('');
  const [chapterQuery,setChapterQuery]=useState('');
  const [expanded,setExpanded]=useState<Record<string,boolean>>({'Chapter 1':true});
  const [source,setSource]=useState<SourceRecord>();
  const course=useLiveQuery(()=>db.courses.get('course-com100-summer-2026'),[]);
  const assignments=useLiveQuery(()=>db.assignments.where('courseId').equals('course-com100-summer-2026').toArray(),[])||[];
  const knowledge=useLiveQuery(()=>db.importedKnowledge.where('accepted').equals(1).toArray(),[])||[];
  const missing=useLiveQuery(()=>db.missingInformation.where('courseId').equals('course-com100-summer-2026').toArray(),[])||[];
  const imports=useLiveQuery(()=>db.privateImports.orderBy('importedAt').reverse().toArray(),[])||[];
  const courseFiles=useLiveQuery(()=>db.files.where('courseId').equals('course-com100-summer-2026').toArray(),[])||[];

  const comKnowledge=knowledge.filter(record=>/COM 100|chapter|smartbook|group|audience|midterm|communication|perception|speech|small group/i.test(`${record.section} ${record.importedSection} ${record.content}`));
  const corrections=comKnowledge.filter(r=>correctionMatcher.test(`${r.section} ${r.importedSection} ${r.content}`)).filter(r=>`${r.title} ${r.content}`.toLowerCase().includes(query.toLowerCase()));
  const groupRecords=comKnowledge.filter(r=>groupMatcher.test(`${r.section} ${r.importedSection} ${r.content}`));
  const announcements=comKnowledge.filter(r=>announcementMatcher.test(`${r.section} ${r.importedSection} ${r.content}`));
  const sortedAssignments=[...assignments].sort((a,b)=>(a.dueAt||a.initialPostDueAt||a.responseDueAt||'9999').localeCompare(b.dueAt||b.initialPostDueAt||b.responseDueAt||'9999'));
  const midterm=assignments.find(a=>a.id==='assignment-midterm');
  const ch9=assignments.find(a=>a.id==='assignment-ch9');
  const ch11=assignments.find(a=>a.id==='assignment-ch11');
  const audience=assignments.find(a=>a.id==='assignment-audience');
  const group=assignments.find(a=>a.id==='assignment-group-action');
  const things=assignments.find(a=>a.id==='assignment-20-things');

  async function openSource(sourceId?:string){if(!sourceId)return;const value=await db.sources.get(sourceId);if(value)setSource(value)}
  async function updateMissing(item:MissingInformationRecord,status:MissingInformationRecord['status']){
    announceSave('saving');
    try{
      await db.missingInformation.put({...item,status,userEdited:true,updatedAt:new Date().toISOString(),version:item.version+1});
      await log('save','missing_information',item.id,`Status changed to ${status}`);
      announceSave('saved');
    }catch(error){announceSave('error');throw error;}
  }

  return <div className="page com100-page">
    <header className="page-header com100-header">
      <div>
        <p className="eyebrow">Summer 2026 · Online asynchronous</p>
        <h1>COM 100</h1>
        <p>{course?.officialTitle||'Official course title needs verification'} · {course?.instructor||'Julia DeGiovanni'} · Brightspace + Connect/SmartBook</p>
        <div className="badges"><Badge tone="info">{course?.status?pretty(course.status):'Private import required'}</Badge><Badge tone="private">Private workspace</Badge>{course?.sourceId&&<button className="text-button" onClick={()=>void openSource(course.sourceId)}>View source</button>}</div>
      </div>
      <div className="quick-actions"><Link className="button" to="/assignments">Assignments</Link><Link className="button" to="/calendar">Calendar</Link><Link className="button" to="/files">Files</Link></div>
    </header>

    {!course&&<section className="panel alert"><h2>Private course data has not been imported</h2><p>Use the Dashboard importer. The repository does not publish your private COM 100 records.</p><Link className="button primary" to="/">Open private importer</Link></section>}

    <nav className="tabs course-tabs" aria-label="COM 100 sections">{tabs.map(value=><button key={value} className={tab===value?'tab active':'tab'} onClick={()=>setTab(value)}>{pretty(value)}</button>)}</nav>

    {tab==='overview'&&<>
      <div className="dashboard-grid">
        <section className="panel"><p className="eyebrow">Course state</p><h2>Progress</h2><dl className="summary-list"><div><dt>Course</dt><dd>{course?.status?pretty(course.status):'Not imported'}</dd></div><div><dt>Midterm</dt><dd>{midterm?.status?pretty(midterm.status):'Not imported'}</dd></div><div><dt>Midterm score</dt><dd>{midterm?.gradeStatus==='graded'?midterm.gradeValue||'Recorded':'Unknown'}</dd></div><div><dt>Chapter 9 SmartBook</dt><dd>{ch9?.status?pretty(ch9.status):'Not imported'}</dd></div><div><dt>Chapter 11 SmartBook</dt><dd>{ch11?.status?pretty(ch11.status):'Not imported'}</dd></div></dl></section>
        <section className="panel"><p className="eyebrow">Submission safety</p><h2>Unconfirmed work</h2><dl className="summary-list"><div><dt>Audience Analysis</dt><dd>{audience?.submissionStatus?pretty(audience.submissionStatus):'Not imported'}</dd></div><div><dt>Group Action Plan</dt><dd>{group?.submissionStatus?pretty(group.submissionStatus):'Not imported'}</dd></div><div><dt>20 Things</dt><dd>{things?.submissionStatus?pretty(things.submissionStatus):'Not imported'}</dd></div></dl><p>A draft never becomes submitted unless you manually confirm it.</p></section>
        <section className="panel"><p className="eyebrow">Approved rules</p><h2>Course integrity</h2><ul className="content-list"><li>A small group is <strong>at least three people</strong>.</li><li>Exact SmartBook wording is preserved when available.</li><li>The midterm is completed with score unknown.</li><li>The entire course remains in progress.</li></ul></section>
        <section className="panel"><p className="eyebrow">Private source</p><h2>Import coverage</h2><p>{imports.length?`${imports.filter(i=>!i.archived).length} active private import(s).`:'No private knowledge base imported yet.'}</p><p>{comKnowledge.length} accepted COM 100-related records are available locally.</p><p>{missing.filter(item=>item.status==='open').length} open missing-information items.</p></section>
      </div>
      <section className="panel"><div className="section-head"><div><p className="eyebrow">Known course activity</p><h2>Timeline</h2></div><Link className="button" to="/calendar">Open calendar</Link></div><div className="timeline-list">{sortedAssignments.map(item=><article className="timeline-item" key={item.id}><div><strong>{item.title}</strong><p>{localDate(item.dueAt||item.initialPostDueAt||item.responseDueAt)}</p></div><div className="badges"><Badge tone={item.status==='completed'?'info':'neutral'}>{pretty(item.status)}</Badge><Badge tone={item.submissionStatus==='unconfirmed'?'warning':'neutral'}>{pretty(item.submissionStatus)}</Badge></div></article>)}</div>{!sortedAssignments.length&&<Empty>Import the private knowledge base to create the approved timeline.</Empty>}</section>
    </>}

    {tab==='assignments'&&<section className="panel"><div className="section-head"><div><p className="eyebrow">Course work</p><h2>Assignments</h2></div><Link className="button primary" to="/assignments">Manage all assignments</Link></div><div className="table-wrap"><table><thead><tr><th>Assignment</th><th>Status</th><th>Submission</th><th>Grade</th><th>Deadline</th><th>Source</th></tr></thead><tbody>{sortedAssignments.map(a=><tr key={a.id}><td>{a.title}</td><td><Badge tone={a.status==='completed'?'info':'neutral'}>{pretty(a.status)}</Badge></td><td><Badge tone={a.submissionStatus==='unconfirmed'?'warning':'neutral'}>{pretty(a.submissionStatus)}</Badge></td><td>{a.gradeStatus==='graded'?a.gradeValue||'Graded':pretty(a.gradeStatus)}</td><td>{localDate(a.dueAt||a.initialPostDueAt||a.responseDueAt)}</td><td>{a.sourceId?<button className="text-button" onClick={()=>void openSource(a.sourceId)}>Details</button>:'Unknown'}</td></tr>)}</tbody></table></div>{!assignments.length&&<Empty>Import the private knowledge base to create the approved COM 100 assignments.</Empty>}</section>}

    {tab==='chapters'&&<section className="chapter-section"><div className="section-head panel"><div><p className="eyebrow">Chapters 1, 3, 9, and 11</p><h2>Course knowledge</h2></div><input aria-label="Search chapter content" placeholder="Search chapter notes" value={chapterQuery} onChange={e=>setChapterQuery(e.target.value)}/></div>{Object.entries(chapterMatchers).map(([chapter,matcher])=>{const records=comKnowledge.filter(record=>matcher.test(`${record.section} ${record.importedSection} ${record.content}`)&&!correctionMatcher.test(`${record.section} ${record.content}`)).filter(record=>`${record.title} ${record.content}`.toLowerCase().includes(chapterQuery.toLowerCase()));const isOpen=expanded[chapter]??false;return <section className="panel chapter-card" key={chapter}><button className="chapter-toggle" aria-expanded={isOpen} onClick={()=>setExpanded(current=>({...current,[chapter]:!isOpen}))}><span><span className="eyebrow">{records.length} records</span><strong>{chapter}</strong></span><span>{isOpen?'Hide':'Show'}</span></button>{chapter==='Chapter 9'&&<div className="alert"><strong>Approved rule:</strong> a small group is at least three people.</div>}{isOpen&&<div className="knowledge-list">{records.map(record=><article className="knowledge-item" key={record.id}><div className="badges"><Badge>{pretty(record.coreStatus)}</Badge><Badge tone="private">{sourceLabel(record)}</Badge></div><h3>{record.title}</h3><p className="pre-wrap">{record.content}</p><small>{record.importedSection||record.section}</small>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>}{isOpen&&!records.length&&<Empty>No matching accepted records found. The original Markdown remains preserved privately.</Empty>}</section>})}</section>}

    {tab==='smartbook'&&<section className="panel"><div className="section-head"><div><p className="eyebrow">Exact corrections first</p><h2>SmartBook corrections</h2></div><div className="inline-actions"><input aria-label="Search SmartBook corrections" placeholder="Search corrections" value={query} onChange={event=>setQuery(event.target.value)}/>{query&&<button className="button" onClick={()=>setQuery('')}>Clear</button>}</div></div><div className="knowledge-list">{corrections.map(record=><article className="knowledge-item correction-item" key={record.id}><div className="badges"><Badge tone="warning">Correction</Badge><Badge>{pretty(record.coreStatus)}</Badge></div><h3>{record.title}</h3><p className="pre-wrap">{record.content}</p><small>Imported section: {record.importedSection||record.section}</small>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>{!corrections.length&&<Empty>No matching correction records. Import the approved knowledge base or clear the search.</Empty>}</section>}

    {tab==='group-project'&&<section className="panel"><p className="eyebrow">Average college experience</p><h2>Group project workspace</h2><div className="alert"><strong>Submission remains unconfirmed.</strong> Draft content is preserved without being treated as submitted.</div><div className="knowledge-list">{groupRecords.map(record=><article className="knowledge-item" key={record.id}><div className="badges"><Badge tone={record.coreStatus==='draft'?'warning':'neutral'}>{pretty(record.coreStatus)}</Badge>{record.unconfirmedSubmission&&<Badge tone="warning">Unconfirmed submission</Badge>}</div><h3>{record.title}</h3><p className="pre-wrap">{record.content}</p><small>{record.importedSection||record.section}</small>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>{!groupRecords.length&&<Empty>No structured group-project records were accepted. The private original Markdown is still preserved.</Empty>}</section>}

    {tab==='announcements'&&<section className="panel"><p className="eyebrow">Professor information</p><h2>Announcements</h2><div className="knowledge-list">{announcements.map(record=><article className="knowledge-item" key={record.id}><div className="badges"><Badge tone="info">Announcement</Badge><Badge>{pretty(record.coreStatus)}</Badge></div><h3>{record.title}</h3><p className="pre-wrap">{record.content}</p><small>{record.importedSection||record.section}</small>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>{!announcements.length&&<Empty>No structured announcement records found yet.</Empty>}</section>}

    {tab==='files'&&<section className="panel"><div className="section-head"><div><p className="eyebrow">Private course documents</p><h2>Course files</h2></div><Link className="button primary" to="/files">Manage files</Link></div><div className="knowledge-list">{courseFiles.filter(file=>!file.archived).map(file=><article className="knowledge-item" key={file.id}><div className="badges"><Badge tone={file.privacy==='private'?'private':'neutral'}>{pretty(file.privacy)}</Badge><Badge>{pretty(file.category)}</Badge></div><h3>{file.displayName}</h3><p>{file.originalFilename} · {(file.sizeBytes/1024).toFixed(1)} KB</p><small>Linked locally to COM 100 · updated {new Date(file.updatedAt).toLocaleString()}</small><Link className="text-button" to="/files">Open in Files</Link></article>)}</div>{!courseFiles.filter(file=>!file.archived).length&&<Empty>No uploaded files are linked to COM 100 yet.</Empty>}<h3>Original knowledge-base imports</h3><div className="knowledge-list">{imports.filter(i=>!i.archived).map(item=><article className="knowledge-item" key={item.id}><div className="badges"><Badge tone="private">Private</Badge><Badge>Markdown source</Badge></div><h3>{item.filename}</h3><p>Imported locally {new Date(item.importedAt).toLocaleString()} · checksum {item.sha256.slice(0,12)}…</p><small>The original Markdown content is preserved in IndexedDB and is not published in the repository.</small></article>)}</div></section>}

    {tab==='missing-information'&&<section className="panel"><p className="eyebrow">Actionable checklist</p><h2>Missing information</h2><div className="knowledge-list">{missing.map(item=><article className="knowledge-item" key={item.id}><div className="badges"><Badge tone={item.status==='open'?'warning':'info'}>{pretty(item.status)}</Badge><Badge tone="private">Private</Badge></div><h3>{item.title}</h3>{item.details&&<p>{item.details}</p>}<small>Imported section: {item.importedSection||'Unknown'}</small><label className="field compact-field"><span>Status</span><select value={item.status} onChange={event=>void updateMissing(item,event.target.value as MissingInformationRecord['status'])}><option value="open">Open</option><option value="uploaded">Uploaded</option><option value="confirmed">Confirmed</option><option value="not_applicable">Not applicable</option><option value="archived">Archived</option></select></label>{item.sourceId&&<button className="text-button" onClick={()=>void openSource(item.sourceId)}>Source details</button>}</article>)}</div>{!missing.length&&<Empty>No COM 100 missing-information records have been imported.</Empty>}</section>}

    {source&&<Modal title="Source details" onClose={()=>setSource(undefined)}><dl className="summary-list"><div><dt>Title</dt><dd>{source.title}</dd></div><div><dt>Type</dt><dd>{pretty(source.type)}</dd></div><div><dt>Privacy</dt><dd>{pretty(source.privacy)}</dd></div><div><dt>Exact wording for entire source</dt><dd>{source.exactWording?'Yes':'No — records may vary'}</dd></div></dl>{source.notes&&<p>{source.notes}</p>}</Modal>}
  </div>
}
