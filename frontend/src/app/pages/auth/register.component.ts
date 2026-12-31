import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { PasswordInputComponent } from '../../shared/password-input.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PasswordInputComponent],
  template: `
    <section class="container mx-auto px-2">
      <div class="bg-white my-4 max-w-lg mx-auto rounded p-7">
        <h1 class="font-semibold text-lg">Welcome to Sumi</h1>
        <form class="grid gap-4 py-4" [formGroup]="form" (ngSubmit)="submit()">
          <div class="grid gap-1">
            <label for="name">Name :</label>
            <input type="text" id="name" formControlName="name" autocomplete="name" placeholder="Enter your name" class="field" />
          </div>
          <div class="grid gap-1">
            <label for="email">Email :</label>
            <input type="email" id="email" formControlName="email" autocomplete="email" placeholder="Enter your email" class="field" />
          </div>
          <app-password-input inputId="password" label="Password" [control]="form.controls.password" />
          <app-password-input inputId="confirmPassword" label="Confirm Password" [control]="form.controls.confirmPassword" />
          <button class="btn-submit" [disabled]="form.invalid || loading()">Register</button>
        </form>
        <p>Already have an account? <a routerLink="/login" class="font-semibold text-green-700 hover:text-green-800">Login</a></p>
      </div>
    </section>
  `,
})
export class RegisterComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly loading = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    confirmPassword: ['', Validators.required],
  });

  submit(): void {
    if (this.form.invalid) return;
    const { confirmPassword, ...body } = this.form.getRawValue();
    if (body.password !== confirmPassword) {
      this.toast.error('Password and confirm password must be the same');
      return;
    }
    this.loading.set(true);
    this.auth.register(body).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.router.navigateByUrl('/login');
      },
      error: () => {},
    });
  }
}
