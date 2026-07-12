import { useState } from 'react';
import { ShieldCheck, Upload } from 'lucide-react';
import { importPrivateKnowledgeBase } from '../../db/privateImport';

export function FirstLaunchImport() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      await importPrivateKnowledgeBase(file);
      setMessage('Knowledge base imported privately into this browser.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Import failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel import-panel" aria-labelledby="private-import-title">
      <div className="icon-badge"><ShieldCheck aria-hidden="true" /></div>
      <div>
        <h2 id="private-import-title">Private first-launch import</h2>
        <p>
          Import the URI HQ knowledge-base Markdown file directly into this browser. Its contents stay in local IndexedDB and are not bundled into the public app.
        </p>
        <label className="button primary" aria-disabled={busy}>
          <Upload size={18} aria-hidden="true" />
          {busy ? 'Importing…' : 'Choose knowledge-base file'}
          <input
            type="file"
            accept=".md,text/markdown,text/plain"
            disabled={busy}
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
        </label>
        {message && <p role="status" className="status-message">{message}</p>}
      </div>
    </section>
  );
}
