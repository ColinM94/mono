import { Redirect, Route, Switch } from 'wouter';

import { GroupPage } from 'pages/groupPage/groupPage.tsx';
import { HomePage } from 'pages/homePage/homePage.tsx';

export const Router = () => {
  return (
    <Switch>
      <Route path="/">
        <HomePage />
      </Route>

      <Route path="/:groupType/:groupId">
        {(params) =>
          params.groupType === 'rooms' || params.groupType === 'zones' ? (
            <GroupPage key={params.groupId} groupId={params.groupId} />
          ) : (
            <Redirect to="/" />
          )
        }
      </Route>

      <Route>
        <Redirect to="/" />
      </Route>
    </Switch>
  );
};
