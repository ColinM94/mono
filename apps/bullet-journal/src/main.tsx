import * as React from 'react';
import ReactDOM from 'react-dom/client';
import { initialiseFirebase } from '@mono/firebase/initialise';

import { firebaseConfig } from 'constants/configs.ts';

import { App } from './app.tsx';
import './styles/theme.css';
import './styles/global.css';

initialiseFirebase(firebaseConfig, undefined, { offlineCache: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
