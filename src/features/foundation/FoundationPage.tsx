import { FirstLaunchImport } from '../import/FirstLaunchImport';

export function FoundationPage({ title, description, showImport = false }: { title: string; description: string; showImport?: boolean }) {
  return (
    <div className="page">
      <header className="page-header">
        <div><p className="eyebrow">Milestone 1 foundation</p><h1>{title}</h1><p>{description}</p></div>
        <span className="privacy-pill">Private workspace</span>
      </header>
      {showImport && <FirstLaunchImport />}
      <section className="panel">
        <h2>Foundation ready</h2>
        <p>This route is active and refresh-safe. Page-specific academic functionality begins in Milestone 2.</p>
      </section>
    </div>
  );
}
