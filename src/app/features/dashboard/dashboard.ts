import { Component, computed, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { Account } from '../../core/models/account.model';
import { AccountService } from '../../core/services/account.service';
import { TransactionService } from '../../core/services/transaction.service';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-dashboard',
  imports: [SharedModule, MatCardModule, MatChipsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly accountService = inject(AccountService);
  private readonly transactionService = inject(TransactionService);

  readonly accounts = this.accountService.accounts;

  readonly hasAccounts = computed(() => this.accounts().length > 0);

  readonly totalAccounts = computed(() => this.accounts().length);

  readonly totalBalance = computed(() =>
    this.accounts().reduce((sum, account) => sum + account.balance, 0),
  );

  readonly totalTransfers = computed(() =>
    this.transactionService.getTransferCount(),
  );

  isChequing(account: Account): boolean {
    return account.accountType === 'chequing';
  }

  getAccountTypeLabel(account: Account): string {
    return account.accountType === 'chequing' ? 'Chequing' : 'Savings';
  }
}
