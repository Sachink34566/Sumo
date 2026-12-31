import { Component, input, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-password-input',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent],
  template: `
    <div class="grid gap-1">
      <label [for]="inputId()">{{ label() }} :</label>
      <div class="bg-blue-50 p-2 border rounded flex items-center focus-within:border-primary-200">
        <input [type]="visible() ? 'text' : 'password'" [id]="inputId()" [formControl]="control()"
          [autocomplete]="autocomplete()" class="w-full outline-none bg-transparent" />
        <button type="button" (click)="visible.set(!visible())"
          [attr.aria-label]="visible() ? 'Hide password' : 'Show password'">
          <app-icon [name]="visible() ? 'eye' : 'eyeOff'" />
        </button>
      </div>
      @if (control().touched && control().hasError('minlength')) {
        <p class="text-sm text-red-600">Use at least 8 characters</p>
      }
    </div>
  `,
})
export class PasswordInputComponent {
  readonly inputId = input.required<string>();
  readonly label = input.required<string>();
  readonly control = input.required<FormControl<string>>();
  readonly autocomplete = input<'current-password' | 'new-password'>('new-password');
  readonly visible = signal(false);
}
