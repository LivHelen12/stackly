import '@fontsource/space-grotesk/500.css';
import '@fontsource/space-grotesk/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/600.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/screens.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { SkipLink } from './components/SkipLink';

const root = document.getElementById('root');
if (root === null) throw new Error('Elemento #root não encontrado');

createRoot(root).render(
  <StrictMode>
    <SkipLink />
    <App />
  </StrictMode>,
);
