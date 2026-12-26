import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces';
import '@fontsource-variable/manrope';
import './styles.css';
import './styles/workspace.css';
import './styles/overview.css';
import './styles/furniture.css';
import './styles/compare.css';
import './styles/exterior-customize.css';
import './styles/walk.css';
import './styles/responsive.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
