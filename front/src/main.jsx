import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import Register from './Register.jsx';
import Test from './test.jsx';
import './styles.css';

const root = document.getElementById('root');

createRoot(root).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
