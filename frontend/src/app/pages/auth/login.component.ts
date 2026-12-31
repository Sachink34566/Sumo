import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { PasswordInputComponent } from '../../shared/password-input.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PasswordInputComponent],
  template: `
    <section class="container mx-auto px-2">
      <div class="bg-white my-4 max-w-lg mx-auto rounded p-7">
        <h1 class="font-semibold text-lg">Login</h1>
        <form class="grid gap-4 py-4" [formGroup]="form" (ngSubmit)="submit()">
          <div class="grid gap-1">
            <label for="email">Email :</label>
            <input type="email" id="email" formControlName="email" autocomplete="email" placeholder="Enter your email" class="field" />
          </div>
          <app-password-input inputId="password" label="Password" autocomplete="current-password" [control]="form.controls.password" />
          <a routerLink="/forgot-password" class="ml-auto hover:text-primary-200">Forgot password ?</a>
          <button class="btn-submit" [disabled]="form.invalid || loading()">Login</button>
        </form>
        <p>Don't have an account? <a routerLink="/register" class="font-semibold text-green-700 hover:text-green-800">Register</a></p>
      </div>
    </section>
  `,
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** Filled from the ?returnUrl= part of the address. */
  readonly returnUrl = input<string>();
  readonly loading = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.auth.login(email, password).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: () => {
        this.toast.success('Login successfully');
        this.router.navigateByUrl(this.returnUrl() ?? '/');
      },
      error: () => {},
    });
  }
}
