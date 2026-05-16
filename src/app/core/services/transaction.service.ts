import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class TransactionService {
  private readonly transactions: unknown[] = [];

  getTransferCount(): number {
    return this.transactions.length;
  }
}
