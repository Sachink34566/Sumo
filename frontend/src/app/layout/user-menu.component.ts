import { Component, inject, output } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from '../shared/icon.component';

@Component({
  selector: 'app-user-menu',
  standalone: true,
  imports: [RouterLink, IconComponent],
  template: `
    <p class="font-semibold">My Account</p>
    <a routerLink="/dashboard/profile" (click)="selected.emit()" class="text-sm flex items-center gap-2 hover:text-primary-200">
      <span class="max-w-52 truncate">{{ auth.user()?.name }}</span>
      @if (auth.isAdmin()) { <span class="text-red-600">(Admin)</span> }
      <app-icon name="externalLink" [size]="15" />
    </a>
    <hr class="my-2" />
    <nav class="text-sm grid gap-1">
      @if (auth.isAdmin()) {
        @for (link of adminLinks; track link.path) {
          <a [routerLink]="link.path" (click)="selected.emit()" class="px-2 hover:bg-orange-200 py-1">{{ link.text }}</a>
        }
      }
      <a routerLink="/dashboard/myorders" (click)="selected.emit()" class="px-2 hover:bg-orange-200 py-1">My Orders</a>
      <a routerLink="/dashboard/address" (click)="selected.emit()" class="px-2 hover:bg-orange-200 py-1">Save Address</a>
      <button type="button" (click)="logout()" class="text-left px-2 hover:bg-orange-200 py-1">Log Out</button>
    </nav>
  `,
})
export class UserMenuComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  /** Emits after a click, so the parent can close the menu. */
  readonly selected = output();

  readonly adminLinks = [
    { path: '/dashboard/category', text: 'Category' },
    { path: '/dashboard/subcategory', text: 'Sub Category' },
    { path: '/dashboard/upload-product', text: 'Upload Product' },
    { path: '/dashboard/product', text: 'Product' },
  ];

  logout(): void {
    this.auth.logout().subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.router.navigateByUrl('/');
      },
      error: () => {},
    });
  }
}
