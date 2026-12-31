import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../core/cart.service';
import { IconComponent } from '../shared/icon.component';
import { RupeesPipe } from '../shared/pipes';

@Component({
  selector: 'app-cart-mobile-link',
  standalone: true,
  imports: [RouterLink, IconComponent, RupeesPipe],
  host: { class: 'block sticky bottom-4 z-30 lg:hidden' },
  template: `
    @if (cart.items().length) {
      <a routerLink="/cart" class="m-2 bg-green-600 px-2 py-1 rounded text-white text-sm flex items-center justify-between gap-3">
        <span class="flex items-center gap-2">
          <app-icon name="cart" class="p-2 bg-green-500 rounded" />
          <span class="text-xs">
            <span class="block">{{ cart.totalQty() }} items</span>
            <span class="block">{{ cart.totalPrice() | rupees }}</span>
          </span>
        </span>
        <span class="flex items-center gap-1">View Cart <app-icon name="caretRight" /></span>
      </a>
    }
  `,
})
export class CartMobileLinkComponent {
  readonly cart = inject(CartService);
}
