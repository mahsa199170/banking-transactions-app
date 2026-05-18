import { Injectable, signal } from '@angular/core';
import { Transaction } from '../models/transaction.model';

const TRANSACTIONS_STORAGE_KEY = 'banking_transactions';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly transactionsState = signal<Transaction[]>([]);

  readonly transactions = this.transactionsState.asReadonly();

  constructor() {
    this.loadFromStorage();
  }

  getTransferCount(): number {
    return this.transactionsState().length;
  }

  getTransactionsByAccountId(accountId: string): Transaction[] {
    return this.transactionsState().filter(
      (transaction) =>
        transaction.fromAccountId === accountId ||
        transaction.toAccountId === accountId,
    );
  }

  createTransaction(transaction: Transaction): void {
    this.transactionsState.update((transactions) => [
      transaction,
      ...transactions,
    ]);
    this.persistToStorage();
  }

  private loadFromStorage(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      const stored = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
      if (!stored) {
        return;
      }

      const transactions = JSON.parse(stored) as Transaction[];
      if (Array.isArray(transactions)) {
        this.transactionsState.set(transactions);
      }
    } catch {
      this.transactionsState.set([]);
    }
  }

  private persistToStorage(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(
      TRANSACTIONS_STORAGE_KEY,
      JSON.stringify(this.transactionsState()),
    );
  }
}
