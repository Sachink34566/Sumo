import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

/** Opened from the link in the registration email. */
@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="container mx-auto px-2">
      <div class="bg-white my-4 max-w-lg mx-auto rounded p-7 text-center grid gap-4">
        <h1 class="font-semibold text-lg">{{ message() }}</h1>
        <a routerLink="/login" class="font-semibold text-green-700 hover:text-green-800">Go to Login</a>
      </div>
    </section>
  `,
})
export class VerifyEmailComponent implements OnInit {
  private readonly auth = inject(AuthService);
  readonly code = input('');
  readonly message = signal('Verifying your email...');

  ngOnInit(): void {
    this.auth.verifyEmail(this.code() ?? '').subscribe({
      next: ({ message }) => this.message.set(message),
      error: () => this.message.set('This link is invalid or was already used'),
    });
  }
}
