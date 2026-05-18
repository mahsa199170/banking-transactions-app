import { CurrencyPipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { Router } from '@angular/router';
import { map, startWith } from 'rxjs';
import { APP_ROUTES } from '../../core/app-routes.constants';
import { Account } from '../../core/models/account.model';
import { Transaction } from '../../core/models/transaction.model';
import { AccountService } from '../../core/services/account.service';
import { NotificationService } from '../../core/services/notification.service';
import { TransactionService } from '../../core/services/transaction.service';
import { SharedModule } from '../../shared/shared.module';

function sameAccountValidator(control: AbstractControl): ValidationErrors | null {
  const fromAccountId = control.get('fromAccountId')?.value;
  const toAccountId = control.get('toAccountId')?.value;

  if (fromAccountId && toAccountId && fromAccountId === toAccountId) {
    return { sameAccount: true };
  }

  return null;
}

@Component({
  selector: 'app-transfers',
  imports: [
    SharedModule,
    CurrencyPipe,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './transfers.html',
  styleUrl: './transfers.scss',
})
export class Transfers {
  private readonly fb = inject(FormBuilder);
  private readonly accountService = inject(AccountService);
  private readonly transactionService = inject(TransactionService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  readonly submitted = signal(false);
  readonly errorMessage = signal<string | null>(null);

  /** Two-way bound account views — balances update in the UI after each transfer. */
  fromAccountView: Account | null = null;
  toAccountView: Account | null = null;

  readonly transferForm = this.fb.group(
    {
      fromAccountId: ['', Validators.required],
      toAccountId: ['', Validators.required],
      amount: [null as number | null, [Validators.required, Validators.min(0.01)]],
      note: [''],
    },
    { validators: sameAccountValidator },
  );

  readonly accounts = this.accountService.accounts;

  private readonly fromAccountId = toSignal(
    this.transferForm.controls.fromAccountId.valueChanges.pipe(
      startWith(this.transferForm.controls.fromAccountId.value),
    ),
    { initialValue: this.transferForm.controls.fromAccountId.value },
  );

  private readonly toAccountId = toSignal(
    this.transferForm.controls.toAccountId.valueChanges.pipe(
      startWith(this.transferForm.controls.toAccountId.value),
    ),
    { initialValue: this.transferForm.controls.toAccountId.value },
  );

  private readonly amountValue = toSignal(
    this.transferForm.controls.amount.valueChanges.pipe(
      startWith(this.transferForm.controls.amount.value),
    ),
    { initialValue: this.transferForm.controls.amount.value },
  );

  private readonly formValid = toSignal(
    this.transferForm.statusChanges.pipe(
      startWith(this.transferForm.status),
      map(() => this.transferForm.valid),
    ),
    { initialValue: this.transferForm.valid },
  );

  readonly hasEnoughAccounts = computed(() => this.accounts().length >= 2);

  readonly selectedFromAccountId = computed(() => this.fromAccountId());

  readonly availableDestinationAccounts = computed(() => {
    const fromId = this.fromAccountId();
    return this.accounts().filter((account) => account.id !== fromId);
  });

  readonly enteredAmount = computed(() => {
    const amount = Number(this.amountValue());
    return Number.isFinite(amount) ? amount : null;
  });

  readonly isSameAccount = computed(() => {
    const fromId = this.fromAccountId();
    const toId = this.toAccountId();
    return !!fromId && !!toId && fromId === toId;
  });

  readonly hasInsufficientFunds = computed(() => {
    const amount = this.enteredAmount();
    return (
      !!this.fromAccountView &&
      amount !== null &&
      amount > this.fromAccountView.balance
    );
  });

  readonly sourceBalanceAfterTransfer = computed(() => {
    const amount = this.enteredAmount();
    if (!this.fromAccountView || amount === null || amount <= 0) {
      return null;
    }
    return this.fromAccountView.balance - amount;
  });

  readonly destinationBalanceAfterTransfer = computed(() => {
    const amount = this.enteredAmount();
    if (!this.toAccountView || amount === null || amount <= 0) {
      return null;
    }
    return this.toAccountView.balance + amount;
  });

  readonly canShowPreview = computed(() => {
    return (
      this.hasEnoughAccounts() &&
      !!this.fromAccountView &&
      !!this.toAccountView &&
      !this.isSameAccount() &&
      this.enteredAmount() !== null &&
      this.enteredAmount()! > 0 &&
      !this.hasInsufficientFunds()
    );
  });

  readonly isSubmitDisabled = computed(
    () =>
      !this.hasEnoughAccounts() ||
      !this.formValid() ||
      this.isSameAccount() ||
      this.hasInsufficientFunds(),
  );

  constructor() {
    effect(() => {
      const fromId = this.fromAccountId();
      const toId = this.toAccountId();

      if (fromId && toId && fromId === toId) {
        this.transferForm.controls.toAccountId.setValue('');
      }
    });

    effect(() => {
      this.fromAccountId();
      this.accounts();
      this.syncFromAccountView();
    });

    effect(() => {
      this.toAccountId();
      this.accounts();
      this.syncToAccountView();
    });

    this.transferForm.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.errorMessage()) {
        this.errorMessage.set(null);
      }
    });
  }

  private syncFromAccountView(): void {
    const fromId = this.fromAccountId();
    if (!fromId) {
      this.fromAccountView = null;
      return;
    }

    const account = this.accounts().find((item) => item.id === fromId);
    this.fromAccountView = account ? { ...account } : null;
  }

  private syncToAccountView(): void {
    const toId = this.toAccountId();
    if (!toId) {
      this.toAccountView = null;
      return;
    }

    const account = this.accounts().find((item) => item.id === toId);
    this.toAccountView = account ? { ...account } : null;
  }

  private scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  formatAccountOption(account: Account): string {
    const typeLabel =
      account.accountType === 'chequing' ? 'Chequing' : 'Savings';
    const balance = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(account.balance);

    return `${account.accountName} — ${typeLabel} — ${balance}`;
  }

  shouldShowError(
    controlName: 'fromAccountId' | 'toAccountId' | 'amount' | 'note',
  ): boolean {
    const control = this.transferForm.controls[controlName];
    return control.invalid && (control.touched || this.submitted());
  }

  showSameAccountError(): boolean {
    return (
      this.isSameAccount() &&
      (this.transferForm.controls.toAccountId.touched || this.submitted())
    );
  }

  showInsufficientBalanceError(): boolean {
    return (
      this.hasInsufficientFunds() &&
      (this.transferForm.controls.amount.touched || this.submitted())
    );
  }

  getFromAccountError(): string {
    if (this.transferForm.controls.fromAccountId.hasError('required')) {
      return 'Please select a source account.';
    }
    return '';
  }

  getToAccountError(): string {
    if (this.transferForm.controls.toAccountId.hasError('required')) {
      return 'Please select a destination account.';
    }
    return '';
  }

  getAmountError(): string {
    const control = this.transferForm.controls.amount;

    if (control.hasError('required')) {
      return 'Transfer amount is required.';
    }
    if (control.hasError('min')) {
      return 'Amount must be greater than 0.';
    }
    return '';
  }

  onSubmit(): void {
    this.scrollToTop();
    this.submitted.set(true);
    this.errorMessage.set(null);

    if (!this.hasEnoughAccounts()) {
      this.errorMessage.set('You need at least two accounts to transfer funds.');
      return;
    }

    if (this.transferForm.invalid || this.isSameAccount() || this.hasInsufficientFunds()) {
      this.transferForm.markAllAsTouched();
      return;
    }

    const { fromAccountId, toAccountId, amount, note } =
      this.transferForm.getRawValue();

    if (!fromAccountId || !toAccountId) {
      this.errorMessage.set('Please select both source and destination accounts.');
      return;
    }

    const fromAccount = this.accountService.getAccountById(fromAccountId);
    const toAccount = this.accountService.getAccountById(toAccountId);

    if (!fromAccount || !toAccount || amount === null) {
      this.errorMessage.set('Unable to complete transfer. Please try again.');
      return;
    }

    try {
      const result = this.accountService.transferFunds(
        fromAccountId,
        toAccountId,
        Number(amount),
      );

      this.fromAccountView = { ...result.fromAccount };
      this.toAccountView = { ...result.toAccount };

      const transaction: Transaction = {
        id: crypto.randomUUID(),
        fromAccountId,
        toAccountId,
        fromAccountName: fromAccount.accountName,
        toAccountName: toAccount.accountName,
        amount: Number(amount),
        note: note?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };

      this.transactionService.createTransaction(transaction);

      this.transferForm.patchValue({
        amount: null,
        note: '',
      });
      this.transferForm.controls.amount.markAsUntouched();
      this.transferForm.controls.note.markAsUntouched();
      this.submitted.set(false);

      this.notificationService.showSuccess(
        'Transfer completed successfully.',
        6000,
        {
          label: 'View transaction history',
          onClick: () => {
            void this.router.navigate(['/', APP_ROUTES.TRANSACTIONS]);
          },
        },
      );
    } catch (error) {
      this.errorMessage.set(
        error instanceof Error
          ? error.message
          : 'Unable to complete transfer. Please try again.',
      );
    }
  }
}
