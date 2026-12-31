import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { PasswordInputComponent } from '../../shared/password-input.component';
import { PasswordResetState } from './auth-state.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, PasswordInputComponent],
  template: `
    <section class="container mx-auto px-2">
      <div class="bg-white my-4 max-w-lg mx-auto rounded p-7">
        <h1 class="font-semibold text-lg">Enter Your New Password</h1>
        <form class="grid gap-4 py-4" [formGroup]="form" (ngSubmit)="submit()">
          <app-password-input inputId="newPassword" label="New Password" [control]="form.controls.newPassword" />
          <app-password-input inputId="confirmPassword" label="Confirm Password" [control]="form.controls.confirmPassword" />
          <button class="btn-submit" [disabled]="form.invalid || loading()">Change Password</button>
        </form>
      </div>
    </section>
  `,
})
export class ResetPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly state = inject(PasswordResetState);

  readonly loading = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  constructor() {
    if (!this.state.resetToken) this.router.navigateByUrl('/forgot-password');
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.resetPassword({ email: this.state.email, resetToken: this.state.resetToken, ...this.form.getRawValue() })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: ({ message }) => {
          this.toast.success(message);
          this.state.email = this.state.resetToken = '';
          this.router.navigateByUrl('/login');
        },
        error: () => {},
      });
  }
}
