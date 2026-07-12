import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { Link, useSearchParams } from 'react-router-dom';
import { db } from '../../db/database';
import { Badge, Empty } from '../../components/common/Ui';

import { normalizeSearch } from '../../lib/search';
type SearchResult = {
  kind: 'course' | 'assignment' | 'imported' | 'source' | 'missing';
  title: string;
  content: string;
  status: string;
  privacy: string;
  href: string;
};

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') || '';
  const [type, setType] = useState(params.get('type') || 'all');
  const courses = useLiveQuery(() => db.courses.toArray(), []) || [];
  const assignments = useLiveQuery(() => db.assignments.toArray(), []) || [];
  const imported = useLiveQuery(() => db.importedKnowledge.toArray(), []) || [];
  const sources = useLiveQuery(() => db.sources.toArray(), []) || [];
  const missing = useLiveQuery(() => db.missingInformation.toArray(), []) || [];
  const settings = useLiveQuery(() => db.settings.toArray(), []) || [];
  const restrict = settings.find((setting) => setting.key === 'restrictSensitiveSearch')?.value !== false;

  const results: SearchResult[] = (() => {
    if (!query) return [];
    const normalizedQuery = normalizeSearch(query);
    const all: SearchResult[] = [
      ...courses.map((record) => ({ kind:'course' as const,title:record.code,content:record.displayTitle,status:record.status,privacy:record.privacy,href:'/courses' })),
      ...assignments.map((record) => ({ kind:'assignment' as const,title:record.title,content:`${record.status} ${record.submissionStatus} ${record.gradeStatus}`,status:record.status,privacy:record.privacy,href:`/assignments?open=${record.id}` })),
      ...imported.map((record) => ({ kind:'imported' as const,title:record.title,content:record.content,status:record.coreStatus,privacy:record.privacy,href:`/search?q=${encodeURIComponent(query)}&type=${type}` })),
      ...sources.map((record) => ({ kind:'source' as const,title:record.title,content:record.notes || record.type,status:record.type,privacy:record.privacy,href:`/search?q=${encodeURIComponent(query)}&type=${type}` })),
      ...missing.map((record) => ({ kind:'missing' as const,title:record.title,content:record.details || '',status:record.status,privacy:record.privacy,href:`/search?q=${encodeURIComponent(query)}&type=${type}` })),
    ];
    return all.filter((record) =>
      (type === 'all' || record.kind === type)
      && normalizeSearch(`${record.title} ${record.content} ${record.status}`).includes(normalizedQuery),
    );
  })();

  function updateQuery(value: string) {
    setParams(value ? { q: value, type } : {});
  }

  return <div className="page">
    <header className="page-header"><div><p className="eyebrow">Global</p><h1>Search</h1><p>Courses, assignments, private imports, sources, statuses, and missing information.</p></div></header>
    <div className="search-bar">
      <input autoFocus value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Search URI HQ" />
      <select value={type} onChange={(event) => { setType(event.target.value); setParams(query ? { q: query, type:event.target.value } : {}); }}>
        <option value="all">All types</option><option value="course">Courses</option><option value="assignment">Assignments</option><option value="imported">Imported records</option><option value="source">Sources</option><option value="missing">Missing information</option>
      </select>
      <button className="button" onClick={() => { setParams({}); setType('all'); }}>Clear Search</button>
    </div>
    <p><strong>{results.length}</strong> result{results.length === 1 ? '' : 's'}</p>
    <section className="panel">
      {results.length ? results.map((result, index) => <Link className="search-result" to={result.href} key={`${result.kind}-${index}`}>
        <div><strong>{result.title}</strong><p>{result.privacy === 'private' && restrict ? 'Private record — excerpt restricted' : result.content.slice(0,180)}</p></div>
        <div><Badge>{result.kind}</Badge><Badge tone="neutral">{result.status}</Badge></div>
      </Link>) : <Empty>{query ? 'No results match this search.' : 'Enter a search term.'}</Empty>}
    </section>
  </div>;
}
