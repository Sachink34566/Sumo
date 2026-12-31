import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { PasswordResetState } from './auth-state.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="container mx-auto px-2">
      <div class="bg-white my-4 max-w-lg mx-auto rounded p-7">
        <h1 class="font-semibold text-lg">Forgot Password</h1>
        <form class="grid gap-4 py-4" [formGroup]="form" (ngSubmit)="submit()">
          <div class="grid gap-1">
            <label for="email">Email :</label>
            <input type="email" id="email" formControlName="email" autocomplete="email" placeholder="Enter your email" class="field" />
          </div>
          <button class="btn-submit" [disabled]="form.invalid || loading()">Send OTP</button>
        </form>
        <p>Already have an account? <a routerLink="/login" class="font-semibold text-green-700 hover:text-green-800">Login</a></p>
      </div>
    </section>
  `,
})
export class ForgotPasswordComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly state = inject(PasswordResetState);

  readonly loading = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
  });

  submit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.auth.forgotPassword(this.form.getRawValue().email).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.state.email = this.form.getRawValue().email;
        this.router.navigateByUrl('/verification-otp');
      },
      error: () => {},
    });
  }
}
