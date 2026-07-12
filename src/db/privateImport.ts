import { db } from './database';

async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function importPrivateKnowledgeBase(file: File): Promise<string> {
  const content = await file.text();
  if (!content.trim()) throw new Error('The selected knowledge-base file is empty.');
  const checksum = await sha256(content);
  const existing = await db.privateImports.where('sha256').equals(checksum).first();
  if (existing) return existing.id;

  const now = new Date().toISOString();
  const id = `private-kb-${checksum.slice(0, 16)}`;
  await db.transaction('rw', db.privateImports, db.changeLog, async () => {
    await db.privateImports.add({
      id,
      filename: file.name,
      mimeType: file.type || 'text/markdown',
      content,
      sha256: checksum,
      importedAt: now,
      classification: 'private_knowledge_base',
      privacy: 'private',
      archived: false,
      createdAt: now,
      updatedAt: now,
      version: 1,
    });
    await db.changeLog.add({
      id: `change-${crypto.randomUUID()}`,
      action: 'private_import_created',
      entityType: 'privateImport',
      entityId: id,
      details: `Imported ${file.name} locally. Content was not published or transmitted.`,
      privacy: 'private',
      archived: false,
      createdAt: now,
      updatedAt: now,
      version: 1,
    });
  });
  return id;
}
