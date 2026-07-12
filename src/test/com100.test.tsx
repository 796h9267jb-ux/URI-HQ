import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import App from '../app/App';

afterEach(()=>cleanup());

describe('COM 100 course workspace',()=>{
  it('renders all eight required tabs',async()=>{
    window.location.hash='#/courses/com-100';
    render(<App/>);
    expect(await screen.findByRole('heading',{name:'COM 100'})).toBeInTheDocument();
    for(const name of ['Overview','Assignments','Chapters','Smartbook','Group Project','Announcements','Files','Missing Information']){
      expect(screen.getByRole('button',{name})).toBeInTheDocument();
    }
  });

  it('shows approved course safety rules',async()=>{
    window.location.hash='#/courses/com-100';
    render(<App/>);
    expect(await screen.findByText(/at least three people/i)).toBeInTheDocument();
    expect(screen.getByText(/entire course remains in progress/i)).toBeInTheDocument();
  });

  it('switches to the SmartBook correction tab',async()=>{
    window.location.hash='#/courses/com-100';
    render(<App/>);
    await userEvent.click(await screen.findByRole('button',{name:'Smartbook'}));
    expect(screen.getByRole('heading',{name:'SmartBook corrections'})).toBeInTheDocument();
    expect(screen.getByRole('textbox',{name:'Search SmartBook corrections'})).toBeInTheDocument();
  });
});

// Parsing coverage stays synthetic so private course content is never bundled in tests.
describe('COM 100 local import coverage',()=>{
  it('captures paragraph notes and fenced drafts without transmitting content',async()=>{
    const { parseKnowledgeBase } = await import('../db/privateImport');
    const sample=`# URI HQ MASTER KNOWLEDGE BASE\n## Cam Bowman\n# 2. COM 100 Summer Class — Complete Course Knowledge Base\n### Chapter 3 Knowledge Base — Perception, Identity, and Image\nPerception is a local course note stored only in this browser.\n### Group Action Plan — Cam’s Final Draft Content\n\`\`\`\nMy individual goal is a private draft.\n\`\`\`\n# 9. Missing / Unknown Information\n- Official syllabus\n# 6. URI Website/App Requirements`;
    const records=parseKnowledgeBase(sample,'coverage');
    expect(records.some(record=>record.content.includes('Perception is a local course note'))).toBe(true);
    expect(records.some(record=>record.content.includes('My individual goal is a private draft'))).toBe(true);
    expect(records.every(record=>record.privacy==='private')).toBe(true);
  });
});
