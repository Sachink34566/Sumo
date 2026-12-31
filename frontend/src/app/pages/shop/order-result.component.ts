import { Component, OnInit, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { CartService } from '../../core/cart.service';

/** The /success and /cancel pages. */
@Component({
  selector: 'app-order-result',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="p-2">
      <div class="max-w-md p-5 rounded mx-auto flex flex-col items-center gap-5"
        [class]="ok() ? 'bg-green-200 text-green-900' : 'bg-red-200 text-red-900'">
        <h1 class="font-bold text-lg text-center">
          @if (!ok()) { Payment cancelled } @else if (type() === 'order') { Order placed successfully } @else { Payment successful }
        </h1>
        <div class="flex gap-3">
          @if (ok()) { <a routerLink="/dashboard/myorders" class="border border-current px-4 py-1">My Orders</a> }
          <a routerLink="/" class="border border-current px-4 py-1">Go To Home</a>
        </div>
      </div>
    </div>
  `,
})
export class OrderResultComponent implements OnInit {
  private readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  readonly ok = input(true);
  readonly type = input<string>();

  ngOnInit(): void {
    if (this.auth.isLoggedIn()) this.cart.load();
  }
}
