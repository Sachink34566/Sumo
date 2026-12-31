import { Injectable } from '@angular/core';

/** Carries the email and reset token between the three "forgot password" pages. Kept in memory only. */
@Injectable({ providedIn: 'root' })
export class PasswordResetState {
  email = '';
  resetToken = '';
}
