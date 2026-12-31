import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth.service';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icon.component';
import { ImageUrlPipe } from '../../shared/pipes';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent, ImageUrlPipe],
  template: `
    <div class="p-4">
      <div class="w-20 h-20 flex items-center justify-center rounded-full overflow-hidden bg-blue-50">
        @if (auth.user()?.avatar; as avatar) {
          <img [src]="avatar | imageUrl" alt="Profile picture" class="w-full h-full object-cover" />
        } @else {
          <app-icon name="user" [size]="65" />
        }
      </div>
      <label class="btn-outline inline-block mt-3 cursor-pointer focus-within:bg-primary-200">
        {{ uploading() ? 'Uploading...' : 'Change picture' }}
        <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only" [disabled]="uploading()" (change)="upload($event)" />
      </label>

      <form class="my-4 grid gap-4" [formGroup]="form" (ngSubmit)="save()">
        <div class="grid gap-1"><label for="name">Name</label><input type="text" id="name" formControlName="name" class="field" /></div>
        <div class="grid gap-1">
          <label for="email">Email @if (!auth.user()?.verify_email) { <span class="text-sm text-red-600">(not verified)</span> }</label>
          <input type="email" id="email" formControlName="email" class="field" />
        </div>
        <div class="grid gap-1"><label for="mobile">Mobile</label><input type="tel" id="mobile" formControlName="mobile" class="field" /></div>
        <button class="btn-primary" [disabled]="form.invalid || saving()">{{ saving() ? 'Saving...' : 'Submit' }}</button>
      </form>
    </div>
  `,
})
export class ProfileComponent {
  readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly uploading = signal(false);
  readonly saving = signal(false);
  readonly form = inject(NonNullableFormBuilder).group({
    name: [this.auth.user()?.name ?? '', Validators.required],
    email: [this.auth.user()?.email ?? '', [Validators.required, Validators.email]],
    mobile: [this.auth.user()?.mobile ?? '', Validators.maxLength(20)],
  });

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.auth.updateProfile(this.form.getRawValue()).pipe(finalize(() => this.saving.set(false)))
      .subscribe({ next: ({ message }) => this.toast.success(message), error: () => {} });
  }

  upload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.uploading.set(true);
    this.auth.uploadAvatar(file).pipe(finalize(() => this.uploading.set(false)))
      .subscribe({ next: ({ message }) => this.toast.success(message), error: () => {} });
  }
}
