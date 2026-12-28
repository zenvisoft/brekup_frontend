import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/colors.css';
import './styles/motion.css';
import './features/call/memes/memes.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
