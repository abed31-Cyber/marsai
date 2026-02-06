import React from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './App.jsx';
import Register from './Register.jsx';
import Test from './test.jsx';
import i18n from './i18n';
import './styles.css';
import SelectionPeriodAdmin from './component/admin/SelectionPeriodAdmin.jsx';
import Dashboard from './component/admin/Dashboard.jsx';
import { Toaster } from "react-hot-toast";

const root = document.getElementById('root');

createRoot(root).render(
  <React.StrictMode>
    <App />
    <Toaster position="top-center" />
    <I18nextProvider i18n={i18n}>
      <App />
    </I18nextProvider>
  </React.StrictMode>
);
