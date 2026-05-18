import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { Dashboard } from './dashboard';

@NgModule({
  imports: [
    SharedModule,
    Dashboard,
    RouterModule.forChild([{ path: '', component: Dashboard }]),
  ],
})
export class DashboardModule {}
