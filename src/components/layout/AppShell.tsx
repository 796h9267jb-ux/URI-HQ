import { NavLink, Outlet } from 'react-router-dom';
import { BookOpen, CalendarDays, FileText, Home, ListChecks, Search, Settings } from 'lucide-react';

const nav = [
  ['Dashboard', '/', Home],
  ['Courses', '/courses', BookOpen],
  ['Assignments', '/assignments', ListChecks],
  ['Calendar', '/calendar', CalendarDays],
  ['Search', '/search', Search],
  ['Files', '/files', FileText],
  ['Settings', '/settings', Settings],
] as const;

export function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span>URI</span> HQ</div>
        <nav aria-label="Primary navigation">
          {nav.map(([label, to, Icon]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              <Icon size={19} aria-hidden="true" /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <span>Summer 2026</span>
          <small>Local-first · Private</small>
        </div>
      </aside>
      <main className="main-content"><Outlet /></main>
      <nav className="bottom-nav" aria-label="Mobile navigation">
        {nav.slice(0, 4).map(([label, to, Icon]) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
            <Icon size={20} aria-hidden="true" /><span>{label}</span>
          </NavLink>
        ))}
        <NavLink to="/more" className={({ isActive }) => isActive ? 'mobile-link active' : 'mobile-link'}>
          <Settings size={20} aria-hidden="true" /><span>More</span>
        </NavLink>
      </nav>
    </div>
  );
}
