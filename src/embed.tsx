/**
 * Embed Entry Point
 * Alternative entry point for iframe embedding
 * Use: import this in an iframe's src
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { EmbedWrapper } from './components/embed/EmbedWrapper';
import './styles/global.css';
import './App.css';

const root = document.getElementById('root');

if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <EmbedWrapper />
    </React.StrictMode>
  );
}
