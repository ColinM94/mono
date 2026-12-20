import { Route, Switch } from 'wouter';

import { HomePage } from 'pages/homePage/homePage.tsx';
import { TablePage } from 'pages/tablePage/tablePage.tsx';

export const Router = () => {
  return (
    <Switch>
      <Route path="/">
        <HomePage />
      </Route>

      <Route path="/components/table">
        <TablePage />
      </Route>
    </Switch>
  );
};
