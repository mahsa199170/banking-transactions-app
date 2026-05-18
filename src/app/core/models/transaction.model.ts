export interface Transaction {
  id: string;
  fromAccountId: string;
  toAccountId: string;
  fromAccountName: string;
  toAccountName: string;
  amount: number;
  note?: string;
  createdAt: string;
}
