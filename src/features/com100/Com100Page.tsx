import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db/database';
import type { ImportedKnowledgeRecord, SourceRecord } from '../../domain/models';
import { Badge, Empty, Modal } from '../../components/common/Ui';

const tabs = ['overview','assignments','chapters','smartbook','group-project','announcements','files','missing-information'] as const;
type Tab = (typeof tabs)[number];

const chapterMatchers: Record<string, RegExp> = {
  'Chapter 1': /chapter 1|communication foundations/i,
  'Chapter 3': /chapter 3|perception|identity|image/i,
  'Chapter 9': /chapter 9|small groups/i,
  'Chapter 11': /chapter 11|choosing, developing|researching a topic/i,
};

function pretty(value:string){return value.replaceAll('_',' ').replace(/\b\w/g,letter=>letter.toUpperCase())}
function isCorrection(record:ImportedKnowledgeRecord){return /correction|wrong|do not|exact connect|risky choice|wrong answer trap/i.test(`${record.section} ${record.content}`)}
function isGroup(record:ImportedKnowledgeRecord){return /group project|group action plan|audience analysis|average college experience|contract expectations|smart objective/i.test(`${record.section} ${record.content}`)}
function isAnnouncement(record:ImportedKnowledgeRecord){return /professor.*announcement|midterm announcement|opened at|questions|one attempt|exams tab/i.test(`${record.section} ${record.content}`)}

export function Com100Page(){
  const [tab,setTab]=useState<Tab>('overview');
  const [query,setQuery]=useState('');
  const [source,setSource]=useState<SourceRecord>();
  const course=useLiveQuery(()=>db.courses.get('course-com100-summer-2026'),[]);
  const assignments=useLiveQuery(()=>db.assignments.where('courseId').equals('course-com100-summer-2026').toArray(),[])||[];
  const knowledge=useLiveQuery(()=>db.importedKnowledge.where('accepted').equals(1).toArray(),[])||[];
  const missing=useLiveQuery(()=>db.missingInformation.where('courseId').equals('course-com100-summer-2026').toArray(),[])||[];
  const imports=useLiveQuery(()=>db.privateImports.orderBy('importedAt').reverse().toArray(),[])||[];

  const comKnowledge=knowledge.filter(record=>/COM 100|chapter|smartbook|group|audience|midterm|communication|perception|speech|small group/i.test(`${record.section} ${record.content}`));
  const corrections=comKnowledge.filter(isCorrection).filter(r=>`${r.title} ${r.content}`.toLowerCase().includes(query.toLowerCase()));
  const groupRecords=comKnowledge.filter(isGroup);
  const announcements=comKnowledge.filter(isAnnouncement);
  const midterm=assignments.find(a=>a.id==='assignment-midterm');
  const ch9=assignments.find(a=>a.id==='assignment-ch9');
  const ch11=assignments.find(a=>a.id==='assignment-ch11');
  const audience=assignments.find(a=>a.id==='assignment-audience');
  const group=assignments.find(a=>a.id==='assignment-group-action');
  const things=assignments.find(a=>a.id==='assignment-20-things');

  async function openSource(sourceId?:string){if(!sourceId)return;const value=await db.sources.get(sourceId);if(value)setSource(value)}

  return <div className="page com100-page">
    <header className="page-header com100-header">
      <div><p className="eyebrow">Summer 2026 · Online asynchronous</p><h1>COM 100</h1><p>{course?.officialTitle||'Official course title needs verification'} · Julia DeGiovanni · Brightspace + Connect/SmartBook</p><div className="badges"><Badge tone="info">{course?.status?pretty(course.status):'Private import required'}</Badge><Badge tone="private">Private workspace</Badge>{course?.sourceId&&<button className="text-button" onClick={()=>void openSource(course.sourceId)}>View source</button>}</div></div>
      <div className="quick-actions"><Link className="button" to="/assignments">Assignments</Link><Link className="button" to="/calendar">Calendar</Link><Link className="button" to="/files">Files</Link></div>
    </header>

    {!course&&<section className="panel alert"><h2>Private course data has not been imported</h2><p>Use the first-launch importer on the Dashboard. The repository does not publish your private COM 100 records.</p><Link className="button primary" to="/">Open private importer</Link></section>}

    <nav className="tabs course-tabs" aria-label="COM 100 sections">{tabs.map(value=><button key={value} className={tab===value?'tab active':'tab'} onClick={()=>setTab(value)}>{pretty(value)}</button>)}</nav>

    {tab==='overview'&&<div className="dashboard-grid">
      <section className="panel"><p className="eyebrow">Course state</p><h2>Overview</h2><dl className="summary-list"><div><dt>Course</dt><dd>{course?.status?pretty(course.status):'Not imported'}</dd></div><div><dt>Midterm</dt><dd>{midterm?.status?pretty(midterm.status):'Not imported'}</dd></div><div><dt>Midterm score</dt><dd>{midterm?.gradeStatus==='graded'?midterm.gradeValue||'Recorded':'Unknown'}</dd></div><div><dt>Chapter 9 SmartBook</dt><dd>{ch9?.status?pretty(ch9.status):'Not imported'}</dd></div><div><dt>Chapter 11 SmartBook</dt><dd>{ch11?.status?pretty(ch11.status):'Not imported'}</dd></div></dl></section>
      <section className="panel"><p className="eyebrow">Submission safety</p><h2>Unconfirmed work</h2><dl className="summary-list"><div><dt>Audience Analysis</dt><dd>{audience?.submissionStatus?pretty(audience.submissionStatus):'Not imported'}</dd></div><div><dt>Group Action Plan</dt><dd>{group?.submissionStatus?pretty(group.submissionStatus):'Not imported'}</dd></div><div><dt>20 Things</dt><dd>{things?.submissionStatus?pretty(things.submissionStatus):'Not imported'}</dd></div></dl><p>A draft never becomes submitted unless you manually confirm it.</p></section>
      <section className="panel"><p className="eyebrow">Course rules</p><h2>Approved corrections</h2><ul className="content-list"><li>A small group is treated as <strong>at least three people</strong>.</li><li>Exact SmartBook wording is preserved when available.</li><li>The midterm is completed, but the score remains unknown.</li><li>The entire course remains in progress.</li></ul></section>
      <section className="panel"><p className="eyebrow">Private source</p><h2>Import status</h2><p>{imports.length?`${imports.filter(i=>!i.archived).length} active private knowledge-base import(s).`:'No private knowledge base imported yet.'}</p><p>{comKnowledge.length} accepted COM 100-related structured records are available locally.</p></section>
    </div>}

    {tab==='assignments'&&<section className="panel"><div className="section-head"><div><p className="eyebrow">Course work</p><h2>Assignments</h2></div><Link className="button primary" to="/assignments">Manage all assignments</Link></div><div className="table-wrap"><table><thead><tr><th>Assignment</th><th>Status</th><th>Submission</th><th>Grade</th><th>Deadline</th></tr></thead><tbody>{assignments.map(a=><tr key={a.id}><td>{a.title}</td><td><Badge tone={a.status==='completed'?'info':'neutral'}>{pretty(a.status)}</Badge></td><td><Badge tone={a.submissionStatus==='unconfirmed'?'warning':'neutral'}>{pretty(a.submissionStatus)}</Badge></td><td>{a.gradeStatus==='graded'?a.gradeValue||'Graded':pretty(a.gradeStatus)}</td><td>{a.dueAt||a.initialPostDueAt||a.responseDueAt?new Date(a.dueAt||a.initialPostDueAt||a.responseDueAt||'').toLocaleString():'Unknown'}</td></tr>)}</tbody></table></div>{!assignments.length&&<Empty>Import the private knowledge base to create the approved COM 100 assignment records.</Empty>}</section>}

    {tab==='chapters'&&<div className="chapter-grid">{Object.entries(chapterMatchers).map(([chapter,matcher])=>{const records=comKnowledge.filter(record=>matcher.test(`${record.section} ${record.content}`)&&!isCorrection(record));return <section className="panel chapter-card" key={chapter}><p className="eyebrow">Course knowledge</p><h2>{chapter}</h2>{chapter==='Chapter 9'&&<div className="alert"><strong>Approved rule:</strong> a small group is at least three people.</div>}<div className="knowledge-list">{records.slice(0,80).map(record=><article className="knowledge-item" key={record.id}><div className="badges"><Badge>{pretty(record.coreStatus)}</Badge><Badge tone="private">{record.section}</Badge></div><h3>{record.title}</h3><p>{record.content}</p>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>{!records.length&&<Empty>No accepted records found for this chapter yet. The original Markdown remains preserved privately.</Empty>}</section>})}</div>}

    {tab==='smartbook'&&<section className="panel"><div className="section-head"><div><p className="eyebrow">Exact corrections first</p><h2>SmartBook corrections</h2></div><input aria-label="Search SmartBook corrections" placeholder="Search corrections" value={query} onChange={event=>setQuery(event.target.value)}/></div><div className="knowledge-list">{corrections.map(record=><article className="knowledge-item correction-item" key={record.id}><div className="badges"><Badge tone="warning">Correction</Badge><Badge>{pretty(record.coreStatus)}</Badge></div><h3>{record.title}</h3><p>{record.content}</p><small>Imported section: {record.section}</small>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>{!corrections.length&&<Empty>No matching correction records. Try importing the approved knowledge base or clearing the search.</Empty>}</section>}

    {tab==='group-project'&&<section className="panel"><p className="eyebrow">Average college experience</p><h2>Group project drafts</h2><div className="alert"><strong>Submission remains unconfirmed.</strong> Draft content is preserved without being treated as submitted.</div><div className="knowledge-list">{groupRecords.map(record=><article className="knowledge-item" key={record.id}><div className="badges"><Badge tone={record.coreStatus==='draft'?'warning':'neutral'}>{pretty(record.coreStatus)}</Badge>{record.unconfirmedSubmission&&<Badge tone="warning">Unconfirmed submission</Badge>}</div><h3>{record.title}</h3><p className="pre-wrap">{record.content}</p><small>{record.section}</small></article>)}</div>{!groupRecords.length&&<Empty>No structured group-project records were accepted. The private original Markdown is still preserved.</Empty>}</section>}

    {tab==='announcements'&&<section className="panel"><p className="eyebrow">Professor information</p><h2>Announcements</h2><div className="knowledge-list">{announcements.map(record=><article className="knowledge-item" key={record.id}><div className="badges"><Badge tone="info">Announcement</Badge><Badge>{pretty(record.coreStatus)}</Badge></div><h3>{record.title}</h3><p>{record.content}</p>{record.sourceId&&<button className="text-button" onClick={()=>void openSource(record.sourceId)}>Source details</button>}</article>)}</div>{!announcements.length&&<Empty>No structured announcement records found yet.</Empty>}</section>}

    {tab==='files'&&<section className="panel"><p className="eyebrow">Course-linked files</p><h2>Files</h2><p>File blobs, version history, and preview fallbacks belong to Milestone 4. This tab links to the existing Files route without pretending those features are complete.</p><Link className="button primary" to="/files">Open Files</Link></section>}

    {tab==='missing-information'&&<section className="panel"><p className="eyebrow">Actionable checklist</p><h2>Missing information</h2><div className="knowledge-list">{missing.map(item=><article className="knowledge-item" key={item.id}><div className="badges"><Badge tone={item.status==='open'?'warning':'info'}>{pretty(item.status)}</Badge><Badge tone="private">Private</Badge></div><h3>{item.title}</h3>{item.details&&<p>{item.details}</p>}<small>Imported section: {item.importedSection||'Unknown'}</small></article>)}</div>{!missing.length&&<Empty>No COM 100 missing-information records have been imported.</Empty>}</section>}

    {source&&<Modal title="Source details" onClose={()=>setSource(undefined)}><dl className="summary-list"><div><dt>Title</dt><dd>{source.title}</dd></div><div><dt>Type</dt><dd>{pretty(source.type)}</dd></div><div><dt>Privacy</dt><dd>{pretty(source.privacy)}</dd></div><div><dt>Exact wording</dt><dd>{source.exactWording?'Yes':'No'}</dd></div></dl>{source.notes&&<p>{source.notes}</p>}</Modal>}
  </div>
}
