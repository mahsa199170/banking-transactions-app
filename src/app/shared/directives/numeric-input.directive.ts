import { Directive, HostListener, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

const ALLOWED_KEYS = new Set([
  'Backspace',
  'Delete',
  'Tab',
  'Escape',
  'Enter',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

@Directive({
  selector: 'input[appNumericInput]',
  standalone: true,
})
export class NumericInputDirective {
  private readonly ngControl = inject(NgControl, { optional: true });

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (ALLOWED_KEYS.has(event.key)) {
      return;
    }

    if (event.ctrlKey || event.metaKey) {
      return;
    }

    if (/^\d$/.test(event.key)) {
      return;
    }

    if (event.key === '.' && !this.getCurrentValue().includes('.')) {
      return;
    }

    event.preventDefault();
  }

  @HostListener('paste', ['$event'])
  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') ?? '';
    this.updateValue(this.getCurrentValue() + pasted);
  }

  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const sanitized = sanitizeDecimalInput(input.value);

    if (sanitized !== input.value) {
      this.updateValue(sanitized);
    }
  }

  private getCurrentValue(): string {
    const value = this.ngControl?.value ?? '';
    return value === null || value === undefined ? '' : String(value);
  }

  private updateValue(raw: string): void {
    const sanitized = sanitizeDecimalInput(raw);
    const control = this.ngControl?.control;

    if (control) {
      control.setValue(sanitized === '' ? null : sanitized);
      return;
    }

    const input = document.activeElement as HTMLInputElement | null;
    if (input) {
      input.value = sanitized;
    }
  }
}

function sanitizeDecimalInput(value: string): string {
  let cleaned = value.replace(/[^\d.]/g, '');
  const dotIndex = cleaned.indexOf('.');

  if (dotIndex !== -1) {
    const beforeDot = cleaned.slice(0, dotIndex + 1);
    const afterDot = cleaned.slice(dotIndex + 1).replace(/\./g, '');
    cleaned = beforeDot + afterDot;
  }

  return cleaned;
}
