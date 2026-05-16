import { Injectable } from '@angular/core';
import { Account } from '../models/account.model';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private readonly accounts: Account[] = [];

  getAccounts(): Account[] {
    return [...this.accounts];
  }
}
