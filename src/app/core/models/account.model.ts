export type AccountType = 'chequing' | 'savings';

export interface Account {
  id: string;
  accountName: string;
  accountType: AccountType;
  balance: number;
}
