import { inject, Injectable } from '@angular/core';
import { MatSnackBar, MatSnackBarConfig } from '@angular/material/snack-bar';

export type NotificationType = 'success' | 'error' | 'info';

export interface NotificationAction {
  label: string;
  onClick: () => void;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly snackBar = inject(MatSnackBar);

  showSuccess(
    message: string,
    duration = 4000,
    action?: NotificationAction,
  ): void {
    this.open(message, 'success', duration, action);
  }

  showError(message: string, duration = 5000): void {
    this.open(message, 'error', duration);
  }

  showInfo(
    message: string,
    duration = 4000,
    action?: NotificationAction,
  ): void {
    this.open(message, 'info', duration, action);
  }

  private open(
    message: string,
    type: NotificationType,
    duration: number,
    action?: NotificationAction,
  ): void {
    const config: MatSnackBarConfig = {
      duration: action ? 8000 : duration,
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: ['app-snackbar', `app-snackbar--${type}`],
    };

    const ref = this.snackBar.open(
      message,
      action?.label ?? 'Close',
      config,
    );

    if (action) {
      ref.onAction().subscribe(() => action.onClick());
    }
  }
}
