import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { Transfers } from './transfers';

@NgModule({
  imports: [
    SharedModule,
    Transfers,
    RouterModule.forChild([{ path: '', component: Transfers }]),
  ],
})
export class TransfersModule {}
