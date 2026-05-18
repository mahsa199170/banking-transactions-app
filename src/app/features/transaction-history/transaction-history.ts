import { Component, computed, inject, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { Account } from '../../core/models/account.model';
import { AccountService } from '../../core/services/account.service';
import { TransactionService } from '../../core/services/transaction.service';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-transaction-history',
  imports: [SharedModule, MatCardModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './transaction-history.html',
  styleUrl: './transaction-history.scss',
})
export class TransactionHistory {
  private readonly accountService = inject(AccountService);
  private readonly transactionService = inject(TransactionService);

  readonly accounts = this.accountService.accounts;
  readonly transactions = this.transactionService.transactions;

  readonly filterAccountId = signal<string>('all');

  readonly hasAccounts = computed(() => this.accounts().length > 0);

  readonly sortedTransactions = computed(() =>
    [...this.transactions()].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
  );

  readonly filteredTransactions = computed(() => {
    const accountId = this.filterAccountId();

    if (accountId === 'all') {
      return this.sortedTransactions();
    }

    return this.transactionService.getTransactionsByAccountId(accountId).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  });

  readonly showEmptyTransactions = computed(
    () => this.hasAccounts() && !this.filteredTransactions().length,
  );

  onFilterChange(accountId: string): void {
    this.filterAccountId.set(accountId);
  }

  formatAccountLabel(account: Account): string {
    const typeLabel =
      account.accountType === 'chequing' ? 'Chequing' : 'Savings';
    return `${account.accountName} (${typeLabel})`;
  }
}
