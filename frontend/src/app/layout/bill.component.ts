import { Component, inject } from '@angular/core';
import { CartService } from '../core/cart.service';
import { RupeesPipe } from '../shared/pipes';

@Component({
  selector: 'app-bill',
  standalone: true,
  imports: [RupeesPipe],
  template: `
    <div class="bg-white p-4 grid gap-1">
      <h3 class="font-semibold">Bill details</h3>
      <div class="flex gap-4 justify-between">
        <p>Items total</p>
        <p class="flex gap-2">
          @if (cart.originalPrice() !== cart.totalPrice()) {
            <span class="line-through text-neutral-400">{{ cart.originalPrice() | rupees }}</span>
          }
          <span>{{ cart.totalPrice() | rupees }}</span>
        </p>
      </div>
      <div class="flex gap-4 justify-between"><p>Quantity total</p><p>{{ cart.totalQty() }} items</p></div>
      <div class="flex gap-4 justify-between"><p>Delivery charge</p><p>Free</p></div>
      <div class="flex gap-4 justify-between font-semibold"><p>Grand total</p><p>{{ cart.totalPrice() | rupees }}</p></div>
    </div>
  `,
})
export class BillComponent {
  readonly cart = inject(CartService);
}
