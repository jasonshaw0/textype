import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/fragment-mono/400.css';
import 'katex/dist/katex.min.css';
import './styles/themes.css';
import './styles/fonts.css';
import './styles/app.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
