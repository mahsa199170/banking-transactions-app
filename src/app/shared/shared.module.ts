import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CustomButton } from './components/custom-button/custom-button';
import { NumericInputDirective } from './directives/numeric-input.directive';

@NgModule({
  imports: [CommonModule, FormsModule, CustomButton, NumericInputDirective],
  exports: [CommonModule, FormsModule, CustomButton, NumericInputDirective],
})
export class SharedModule {}
