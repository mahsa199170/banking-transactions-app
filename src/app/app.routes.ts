import { Routes } from '@angular/router';
import { APP_ROUTES } from './core/app-routes.constants';
import { Dashboard } from './features/dashboard/dashboard';
import { CreateAccount } from './features/create-account/create-account';
import { Transfers } from './features/transfers/transfers';
import { TransactionHistory } from './features/transaction-history/transaction-history';
import { NotFoundPage } from './features/not-found-page/not-found-page';

export const routes: Routes = [
  {
    path: APP_ROUTES.DASHBOARD,
    component: Dashboard,
  },
  {
    path: APP_ROUTES.ACCOUNTS,
    component: CreateAccount,
  },
  {
    path: APP_ROUTES.TRANSFERS,
    component: Transfers,
  },
  {
    path: APP_ROUTES.TRANSACTIONS,
    component: TransactionHistory,
  },
  {
    path: '**',
    component: NotFoundPage,
  },
];
