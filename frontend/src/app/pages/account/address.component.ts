import { Component, inject, signal } from '@angular/core';
import { Address } from '../../core/models';
import { OrderService } from '../../core/order.service';
import { ToastService } from '../../core/toast.service';
import { AddressFormComponent } from '../../shared/address-form.component';
import { IconComponent } from '../../shared/icon.component';

@Component({
  selector: 'app-address',
  standalone: true,
  imports: [AddressFormComponent, IconComponent],
  template: `
    <div class="bg-white shadow-md px-2 py-2 flex justify-between gap-4 items-center">
      <h1 class="font-semibold">Address</h1>
      <button type="button" (click)="open()" class="btn-outline">Add Address</button>
    </div>
    <div class="bg-blue-50 p-2 grid gap-4">
      @for (address of addresses(); track address._id) {
        <div class="border rounded p-3 flex gap-3 bg-white">
          <div class="w-full">
            <p>{{ address.address_line }}</p>
            <p>{{ address.city }}</p>
            <p>{{ address.state }}</p>
            <p>{{ address.country }} - {{ address.pincode }}</p>
            <p>{{ address.mobile }}</p>
          </div>
          <div class="flex flex-col justify-between">
            <button type="button" (click)="open(address)" aria-label="Edit address"
              class="bg-green-200 p-1 rounded hover:text-white hover:bg-green-600"><app-icon name="edit" [size]="20" /></button>
            <button type="button" (click)="remove(address)" aria-label="Remove address"
              class="bg-red-200 p-1 rounded hover:text-white hover:bg-red-600"><app-icon name="delete" [size]="20" /></button>
          </div>
        </div>
      }
      <button type="button" (click)="open()" class="h-16 border-2 border-dashed">Add address</button>
    </div>
    @if (formOpen()) {
      <app-address-form [address]="editing()" (saved)="formOpen.set(false); load()" (closed)="formOpen.set(false)" />
    }
  `,
})
export class AddressComponent {
  private readonly orders = inject(OrderService);
  private readonly toast = inject(ToastService);

  readonly addresses = signal<Address[]>([]);
  readonly editing = signal<Address | undefined>(undefined);
  readonly formOpen = signal(false);

  constructor() {
    this.load();
  }

  load(): void {
    this.orders.addresses().subscribe({ next: (addresses) => this.addresses.set(addresses), error: () => {} });
  }

  open(address?: Address): void {
    this.editing.set(address);
    this.formOpen.set(true);
  }

  remove(address: Address): void {
    this.orders.removeAddress(address._id).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.load();
      },
      error: () => {},
    });
  }
}
