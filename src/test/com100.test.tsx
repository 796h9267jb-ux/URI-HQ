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
    for(const name of ['Overview','Assignments','Chapters','Smartbook','Group-Project','Announcements','Files','Missing-Information']){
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
