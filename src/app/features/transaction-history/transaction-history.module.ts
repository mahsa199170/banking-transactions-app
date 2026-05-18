import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TransactionHistory } from './transaction-history';

@NgModule({
  imports: [
    SharedModule,
    TransactionHistory,
    RouterModule.forChild([{ path: '', component: TransactionHistory }]),
  ],
})
export class TransactionHistoryModule {}
