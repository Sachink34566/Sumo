import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { Order } from '../../core/models';
import { OrderService } from '../../core/order.service';
import { LoadingComponent } from '../../shared/loading.component';
import { NoDataComponent } from '../../shared/no-data.component';
import { ImageUrlPipe, RupeesPipe } from '../../shared/pipes';

@Component({
  selector: 'app-my-orders',
  standalone: true,
  imports: [DatePipe, LoadingComponent, NoDataComponent, ImageUrlPipe, RupeesPipe],
  template: `
    <h1 class="bg-white shadow-md p-3 font-semibold">My Orders</h1>
    @for (order of orders(); track order._id) {
      <article class="border-b p-4 text-sm grid gap-2">
        <p>Order No : {{ order.orderId }}</p>
        <div class="flex gap-3">
          <img [src]="order.product_details.image[0] | imageUrl" [alt]="order.product_details.name" class="w-14 h-14 object-scale-down" />
          <div>
            <p class="font-medium">{{ order.product_details.name }}</p>
            <p>Qty {{ order.quantity }} · {{ order.totalAmt | rupees }}</p>
            <p class="text-neutral-500">{{ order.createdAt | date: 'd MMM y, h:mm a' }} · {{ order.payment_status }}</p>
          </div>
        </div>
      </article>
    } @empty {
      @if (loading()) { <app-loading class="block p-6" /> } @else { <app-no-data text="No orders yet" /> }
    }
  `,
})
export class MyOrdersComponent {
  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);

  constructor() {
    inject(OrderService).orders().pipe(finalize(() => this.loading.set(false)))
      .subscribe({ next: (orders) => this.orders.set(orders), error: () => {} });
  }
}
