import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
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
import { MatRadioModule } from '@angular/material/radio';
import { map, startWith } from 'rxjs';
import { AccountType } from '../../core/models/account.model';
import { AccountService } from '../../core/services/account.service';
import { NotificationService } from '../../core/services/notification.service';
import { SharedModule } from '../../shared/shared.module';
import type { ButtonVariant } from '../../shared/components/custom-button/custom-button';

function positiveBalanceValidator(
  control: AbstractControl,
): ValidationErrors | null {
  const value = control.value;
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const balance = Number(value);
  if (Number.isNaN(balance) || balance <= 0) {
    return { positiveBalance: true };
  }

  return null;
}

@Component({
  selector: 'app-create-account',
  imports: [
    SharedModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatRadioModule,
  ],
  templateUrl: './create-account.html',
  styleUrl: './create-account.scss',
})
export class CreateAccount {
  private readonly fb = inject(FormBuilder);
  private readonly accountService = inject(AccountService);
  private readonly notificationService = inject(NotificationService);

  readonly form = this.fb.group({
    accountName: this.fb.nonNullable.control('', [
      Validators.required,
      Validators.minLength(3),
      Validators.maxLength(30),
    ]),
    initialBalance: this.fb.control<number | null>(null, [
      Validators.required,
      positiveBalanceValidator,
    ]),
    accountType: this.fb.nonNullable.control('' as AccountType | '', [
      Validators.required,
    ]),
  });

  private readonly accountTypeValue = toSignal(
    this.form.controls.accountType.valueChanges.pipe(
      startWith(this.form.controls.accountType.value),
    ),
    { initialValue: this.form.controls.accountType.value },
  );

  private readonly formValid = toSignal(
    this.form.statusChanges.pipe(
      startWith(this.form.status),
      map(() => this.form.valid),
    ),
    { initialValue: this.form.valid },
  );

  readonly selectedAccountType = computed(() => this.accountTypeValue());

  readonly showSubmitButton = computed(() => {
    const type = this.selectedAccountType();
    return type === 'chequing' || type === 'savings';
  });

  readonly buttonVariant = computed((): ButtonVariant => {
    const type = this.selectedAccountType();
    if (type === 'chequing') {
      return 'chequing';
    }
    if (type === 'savings') {
      return 'savings';
    }
    return 'default';
  });

  readonly buttonLabel = computed(() => {
    switch (this.selectedAccountType()) {
      case 'chequing':
        return 'Open chequing account';
      case 'savings':
        return 'Open savings account';
      default:
        return 'Open account';
    }
  });

  readonly isSubmitDisabled = computed(() => !this.formValid());

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { accountName, initialBalance, accountType } = this.form.getRawValue();

    const account = this.accountService.createAccount({
      accountName,
      accountType: accountType as AccountType,
      balance: Number(initialBalance),
    });

    const typeLabel = account.accountType === 'chequing' ? 'Chequing' : 'Savings';

    this.notificationService.showSuccess(
      `${typeLabel} account "${account.accountName}" was opened successfully.`,
    );

    this.form.reset({
      accountName: '',
      initialBalance: null,
      accountType: '' as AccountType | '',
    });
  }

  showError(controlName: 'accountName' | 'initialBalance' | 'accountType'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  getAccountNameError(): string {
    const control = this.form.controls.accountName;
    if (control.hasError('required')) {
      return 'Account name is required.';
    }
    if (control.hasError('minlength')) {
      return 'Account name must be at least 3 characters.';
    }
    if (control.hasError('maxlength')) {
      return 'Account name must be at most 30 characters.';
    }
    return '';
  }

  getInitialBalanceError(): string {
    const control = this.form.controls.initialBalance;
    if (control.hasError('required')) {
      return 'Initial balance is required.';
    }
    if (control.hasError('positiveBalance')) {
      return 'Initial balance must be greater than 0.';
    }
    return '';
  }

  getAccountTypeError(): string {
    if (this.form.controls.accountType.hasError('required')) {
      return 'Account type is required.';
    }
    return '';
  }
}
