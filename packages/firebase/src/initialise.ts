import { initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

import { configureFirebase } from './config.ts';

interface InitialiseSettings {
  /** Cache Firestore data in IndexedDB so the app reads and writes offline and syncs later. */
  offlineCache?: boolean;
}

export const initialiseFirebase = (
  options: FirebaseOptions,
  name?: string,
  settings: InitialiseSettings = {},
) => {
  const app = initializeApp(options, name);
  const db = settings.offlineCache
    ? initializeFirestore(app, {
        localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
      })
    : getFirestore(app);

  configureFirebase(app, getAuth(app), getStorage(app), db);
};
