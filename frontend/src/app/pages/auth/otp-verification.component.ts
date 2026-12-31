import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { PasswordResetState } from './auth-state.service';

@Component({
  selector: 'app-otp-verification',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container mx-auto px-2">
      <div class="bg-white my-4 max-w-lg mx-auto rounded p-7">
        <h1 class="font-semibold text-lg">Enter OTP</h1>
        <form class="grid gap-4 py-4" [formGroup]="form" (ngSubmit)="submit()">
          <div class="grid gap-1">
            <label for="otp">Enter the 6-digit OTP from your email :</label>
            <input type="text" id="otp" formControlName="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6"
              class="field text-center text-2xl font-semibold tracking-[0.5em]" />
          </div>
          <button class="btn-submit" [disabled]="form.invalid || loading()">Verify OTP</button>
        </form>
        <p>Did not get it? <a routerLink="/forgot-password" class="font-semibold text-green-700 hover:text-green-800">Send again</a></p>
      </div>
    </section>
  `,
})
export class OtpVerificationComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly state = inject(PasswordResetState);

  readonly loading = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]],
  });

  constructor() {
    if (!this.state.email) this.router.navigateByUrl('/forgot-password');
  }

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.verifyOtp(this.state.email, this.form.getRawValue().otp).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ message, data }) => {
        this.toast.success(message);
        this.state.resetToken = data.resetToken;
        this.router.navigateByUrl('/reset-password');
      },
      error: () => {},
    });
  }
}
