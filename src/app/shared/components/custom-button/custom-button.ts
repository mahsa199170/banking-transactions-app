import { Component, input, output } from '@angular/core';

export type ButtonVariant = 'chequing' | 'savings' | 'default';

@Component({
  selector: 'app-custom-button',
  imports: [],
  templateUrl: './custom-button.html',
  styleUrl: './custom-button.scss',
})
export class CustomButton {
  readonly label = input.required<string>();
  readonly variant = input<ButtonVariant>('default');
  readonly disabled = input<boolean>(false);
  readonly clicked = output<void>();

  onClick(): void {
    if (!this.disabled()) {
      this.clicked.emit();
    }
  }
}
