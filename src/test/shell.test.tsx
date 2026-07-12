import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../app/App';

describe('responsive application shell', () => {
  it('renders navigation and the private import control', async () => {
    window.location.hash = '#/';
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toBeInTheDocument();
    expect(screen.getByText('Private first-launch import')).toBeInTheDocument();
  });
});
