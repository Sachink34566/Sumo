import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CartService } from '../../core/cart.service';
import { Address } from '../../core/models';
import { OrderService } from '../../core/order.service';
import { ToastService } from '../../core/toast.service';
import { BillComponent } from '../../layout/bill.component';
import { AddressFormComponent } from '../../shared/address-form.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [BillComponent, AddressFormComponent],
  templateUrl: './checkout.component.html',
})
export class CheckoutComponent {
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly cart = inject(CartService);

  readonly addresses = signal<Address[]>([]);
  readonly selectedId = signal('');
  readonly formOpen = signal(false);
  readonly placing = signal(false);
  readonly canOrder = computed(() => !!this.selectedId() && this.cart.items().length > 0 && !this.placing());

  constructor() {
    this.orders.addresses().subscribe({
      next: (addresses) => {
        this.addresses.set(addresses);
        this.selectedId.set(addresses[0]?._id ?? '');
      },
      error: () => {},
    });
  }

  addressAdded(address: Address): void {
    this.addresses.update((list) => [address, ...list]);
    this.selectedId.set(address._id);
    this.formOpen.set(false);
  }

  cashOnDelivery(): void {
    this.placing.set(true);
    this.orders.cashOnDelivery(this.selectedId()).pipe(finalize(() => this.placing.set(false))).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.cart.load();
        this.router.navigate(['/success'], { queryParams: { type: 'order' } });
      },
      error: () => {},
    });
  }

  payOnline(): void {
    this.placing.set(true);
    this.orders.onlinePayment(this.selectedId()).subscribe({
      next: ({ data }) => window.location.assign(data.url), // Stripe's own payment page
      error: () => this.placing.set(false),
    });
  }
}
