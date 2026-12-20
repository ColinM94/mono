import * as React from 'react';
import { Redirect, Route, Switch } from 'wouter';

import { DailyLogPage } from 'pages/dailyLogPage/dailyLogPage.tsx';
import { LoginPage } from 'pages/loginPage/loginPage.tsx';
import { listenToAuth } from 'services/auth.ts';
import { useAuthStore } from 'stores/authStore.ts';
import { todayKey } from 'utils/date.ts';

export const App = () => {
  const user = useAuthStore((state) => state.user);
  const isInitialised = useAuthStore((state) => state.isInitialised);

  React.useEffect(() => listenToAuth(), []);

  if (!isInitialised) return null;
  if (!user) return <LoginPage />;

  return (
    <Switch>
      <Route path="/day/:date">{(params) => <DailyLogPage date={params.date} />}</Route>
      <Route>
        <Redirect to={`/day/${todayKey()}`} replace />
      </Route>
    </Switch>
  );
};
