import { Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { CartService } from '../core/cart.service';
import { Product } from '../core/models';
import { ToastService } from '../core/toast.service';
import { IconComponent } from './icon.component';

@Component({
  selector: 'app-add-to-cart-button',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (item(); as cartItem) {
      <div class="flex items-center">
        <button type="button" (click)="changeQty(-1)" [disabled]="busy()" aria-label="Remove one"
          class="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white p-1.5 rounded flex"><app-icon name="minus" /></button>
        <span class="px-3 font-semibold">{{ cartItem.quantity }}</span>
        <button type="button" (click)="changeQty(1)" [disabled]="busy()" aria-label="Add one"
          class="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white p-1.5 rounded flex"><app-icon name="plus" /></button>
      </div>
    } @else {
      <button type="button" (click)="add()" [disabled]="busy()"
        class="bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-2 lg:px-4 py-1 rounded">Add</button>
    }
  `,
})
export class AddToCartButtonComponent {
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly product = input.required<Product>();
  readonly busy = signal(false);
  readonly item = computed(() => this.cart.items().find((item) => item.productId._id === this.product()._id));

  add(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.error('Please login to add items');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    this.run(this.cart.add(this.product()._id));
  }

  changeQty(change: 1 | -1): void {
    const item = this.item()!;
    const qty = item.quantity + change;
    this.run(qty === 0 ? this.cart.remove(item._id) : this.cart.updateQty(item._id, qty));
  }

  private run(request: Observable<unknown>): void {
    this.busy.set(true);
    request.pipe(finalize(() => this.busy.set(false))).subscribe({ error: () => {} });
  }
}
