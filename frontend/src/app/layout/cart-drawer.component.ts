import { Component, inject, input, output } from '@angular/core';
import { Router } from '@angular/router';
import { CartService } from '../core/cart.service';
import { AddToCartButtonComponent } from '../shared/add-to-cart-button.component';
import { IconComponent } from '../shared/icon.component';
import { FinalPricePipe, ImageUrlPipe, RupeesPipe } from '../shared/pipes';
import { BillComponent } from './bill.component';

/** The side panel on desktop, and the /cart page on mobile. */
@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [AddToCartButtonComponent, IconComponent, FinalPricePipe, ImageUrlPipe, RupeesPipe, BillComponent],
  templateUrl: './cart-drawer.component.html',
})
export class CartDrawerComponent {
  readonly cart = inject(CartService);
  private readonly router = inject(Router);

  readonly drawer = input(false);
  readonly closed = output();

  goTo(path: string): void {
    this.closed.emit();
    this.router.navigateByUrl(path);
  }

  close(): void {
    this.drawer() ? this.closed.emit() : this.router.navigateByUrl('/');
  }
}
