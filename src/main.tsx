import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './app/App';
import { importPublicSeed } from './db/seed';
import './styles/global.css';

void importPublicSeed();

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
