import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { Account } from '../../core/models/account.model';
import { AccountService } from '../../core/services/account.service';
import { TransactionService } from '../../core/services/transaction.service';

@Component({
  selector: 'app-dashboard',
  imports: [CurrencyPipe, MatCardModule, MatChipsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly accountService = inject(AccountService);
  private readonly transactionService = inject(TransactionService, {
    optional: true,
  });

  readonly accounts = this.accountService.getAccounts();

  get totalAccounts(): number {
    return this.accounts.length;
  }

  get totalBalance(): number {
    return this.accounts.reduce((sum, account) => sum + account.balance, 0);
  }

  get totalTransfers(): number {
    return this.transactionService?.getTransferCount() ?? 0;
  }

  get hasAccounts(): boolean {
    return this.accounts.length > 0;
  }

  isChequing(account: Account): boolean {
    return account.accountType === 'chequing';
  }

  getAccountTypeLabel(account: Account): string {
    return account.accountType === 'chequing' ? 'Chequing' : 'Savings';
  }
}
