import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CreateAccount } from './create-account';

@NgModule({
  imports: [
    SharedModule,
    CreateAccount,
    RouterModule.forChild([{ path: '', component: CreateAccount }]),
  ],
})
export class CreateAccountModule {}
