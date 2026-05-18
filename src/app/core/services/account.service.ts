import { Injectable, signal } from '@angular/core';
import { Account, AccountType } from '../models/account.model';

export interface CreateAccountPayload {
  accountName: string;
  accountType: AccountType;
  balance: number;
}

export interface TransferFundsResult {
  fromAccount: Account;
  toAccount: Account;
}

const ACCOUNTS_STORAGE_KEY = 'banking-accounts';

@Injectable({
  providedIn: 'root',
})
export class AccountService {
  private readonly accountsState = signal<Account[]>([]);

  readonly accounts = this.accountsState.asReadonly();

  constructor() {
    this.loadFromStorage();
  }

  getAccountById(id: string): Account | undefined {
    return this.accountsState().find((account) => account.id === id);
  }

  createAccount(payload: CreateAccountPayload): Account {
    const account: Account = {
      id: crypto.randomUUID(),
      accountName: payload.accountName.trim(),
      accountType: payload.accountType,
      balance: payload.balance,
    };

    this.accountsState.update((accounts) => [...accounts, account]);
    this.persistToStorage();
    return account;
  }

  updateAccounts(accounts: Account[]): void {
    this.accountsState.set(accounts);
    this.persistToStorage();
  }

  transferFunds(
    fromAccountId: string,
    toAccountId: string,
    amount: number,
  ): TransferFundsResult {
    if (fromAccountId === toAccountId) {
      throw new Error('Source and destination accounts must be different.');
    }

    const accounts = this.accountsState();
    const fromAccount = accounts.find((account) => account.id === fromAccountId);
    const toAccount = accounts.find((account) => account.id === toAccountId);

    if (!fromAccount || !toAccount) {
      throw new Error('One or both accounts were not found.');
    }

    if (amount <= 0) {
      throw new Error('Transfer amount must be greater than 0.');
    }

    if (amount > fromAccount.balance) {
      throw new Error('Amount cannot exceed available balance.');
    }

    const updatedFrom: Account = {
      ...fromAccount,
      balance: fromAccount.balance - amount,
    };
    const updatedTo: Account = {
      ...toAccount,
      balance: toAccount.balance + amount,
    };

    const updatedAccounts = accounts.map((account) => {
      if (account.id === fromAccountId) {
        return updatedFrom;
      }
      if (account.id === toAccountId) {
        return updatedTo;
      }
      return account;
    });

    this.updateAccounts(updatedAccounts);

    return {
      fromAccount: updatedFrom,
      toAccount: updatedTo,
    };
  }

  private loadFromStorage(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    try {
      const stored = localStorage.getItem(ACCOUNTS_STORAGE_KEY);
      if (!stored) {
        return;
      }

      const accounts = JSON.parse(stored) as Account[];
      if (Array.isArray(accounts)) {
        this.accountsState.set(accounts);
      }
    } catch {
      this.accountsState.set([]);
    }
  }

  private persistToStorage(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    localStorage.setItem(
      ACCOUNTS_STORAGE_KEY,
      JSON.stringify(this.accountsState()),
    );
  }
}
