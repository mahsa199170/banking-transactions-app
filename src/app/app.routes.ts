import { Routes } from '@angular/router';
import { APP_ROUTES } from './core/app-routes.constants';
import { NotFoundPage } from './features/not-found-page/not-found-page';

export const routes: Routes = [
  {
    path: APP_ROUTES.DASHBOARD,
    loadChildren: () =>
      import('./features/dashboard/dashboard.module').then(
        (m) => m.DashboardModule,
      ),
  },
  {
    path: APP_ROUTES.ACCOUNTS,
    loadChildren: () =>
      import('./features/create-account/create-account.module').then(
        (m) => m.CreateAccountModule,
      ),
  },
  {
    path: APP_ROUTES.TRANSFERS,
    loadChildren: () =>
      import('./features/transfers/transfers.module').then(
        (m) => m.TransfersModule,
      ),
  },
  {
    path: APP_ROUTES.TRANSACTIONS,
    loadChildren: () =>
      import('./features/transaction-history/transaction-history.module').then(
        (m) => m.TransactionHistoryModule,
      ),
  },
  {
    path: '**',
    component: NotFoundPage,
  },
];
