import * as React from 'react';
import ReactDOM from 'react-dom/client';
import { Route, Switch } from 'wouter';
import { initialiseFirebase } from '@mono/firebase/initialise';
import { getDocumentSnapshot, setDocument } from '@mono/firebase/firestore';

import type { User } from 'types/user.ts';
import { useAppStore } from 'stores/useAppStore/useAppStore.ts';
import { Splash } from 'components/splash/splash.tsx';
import { Toast } from 'components/toast/toast.tsx';
import { InvalidPage } from 'pages/invalidPage/invalidPage.tsx';
import { CharactersPage } from 'pages/charactersPage/charactersPage.tsx';
import { JoinPage } from 'pages/joinPage/joinPage.tsx';
import { MainMenuPage } from 'pages/mainMenu/mainMenuPage.tsx';
import { PlayPage } from 'pages/playPage/playPage.tsx';
import { RulesPage } from 'pages/rulesPage/rulesPage.tsx';
import { firebaseConfig } from 'constants/config.ts';
import { initIcons } from 'constants/icons.ts';

import 'styles/global.scss';

initialiseFirebase(firebaseConfig);
initIcons();

export const App = () => {
  const { user, updateAppStore } = useAppStore();

  React.useEffect(() => {
    const unsubscribe = getDocumentSnapshot<User>({
      id: user.id,
      collection: 'users',
      callback: (value) => {
        if (!value) {
          void setDocument<{ id: string; name: string }>({
            id: user.id,
            collection: 'users',
            data: user,
          });

          return;
        }

        updateAppStore({ user: value });
        return;
      },
    });

    return () => unsubscribe?.();
  }, [user.id]);

  return (
    <>
      <Switch>
        <Route path="/">
          <MainMenuPage />
        </Route>

        <Route path="join">
          <JoinPage />
        </Route>

        <Route path="play/:sessionId">
          <PlayPage />
        </Route>

        <Route path="characters">
          <CharactersPage />
        </Route>

        <Route path="rules">
          <RulesPage />
        </Route>

        <Route path="*">
          <InvalidPage />
        </Route>
      </Switch>

      <Splash />
      <Toast />
    </>
  );
};

const rootElement = document.getElementById('root')!;
if (!rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
}

// Disabled ready button still works
// Can change votes while readied up
// Show who voted yes and no for member selection.
// Make vote result dramatic.
// Quest member selection is nt being reset between chracters.
// Show chips for votes fail/win
// Hide quest votes during quest
// Host should have ready button
// List of other players on quest not working
// Remove ready buttons on screens where not needed
// Show who went on quest in quest info
// Disable fail quest button for good guys
// Remove servants from character select. Just choose special characters.
