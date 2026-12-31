import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { Address } from '../core/models';
import { OrderService } from '../core/order.service';
import { ToastService } from '../core/toast.service';
import { IconComponent } from './icon.component';

/** Adds a new address, or edits one when [address] is given. */
@Component({
  selector: 'app-address-form',
  standalone: true,
  imports: [ReactiveFormsModule, IconComponent],
  template: `
    <section class="overlay" role="dialog" aria-modal="true">
      <div class="dialog max-w-lg">
        <div class="flex justify-between items-center gap-4">
          <h2 class="font-semibold">{{ address() ? 'Edit Address' : 'Add Address' }}</h2>
          <button type="button" (click)="closed.emit()" class="hover:text-red-500" aria-label="Close">
            <app-icon name="close" [size]="25" />
          </button>
        </div>
        <form class="mt-4 grid gap-4" [formGroup]="form" (ngSubmit)="save()">
          @for (field of fields; track field.key) {
            <div class="grid gap-1">
              <label [for]="field.key">{{ field.label }} :</label>
              <input type="text" [id]="field.key" [formControlName]="field.key" class="field" />
            </div>
          }
          <button class="btn-primary" [disabled]="form.invalid || saving()">Submit</button>
        </form>
      </div>
    </section>
  `,
})
export class AddressFormComponent implements OnInit {
  private readonly orders = inject(OrderService);
  private readonly toast = inject(ToastService);

  readonly address = input<Address>();
  readonly saved = output<Address>();
  readonly closed = output();
  readonly saving = signal(false);

  readonly fields = [
    { key: 'address_line', label: 'Address Line' },
    { key: 'city', label: 'City' },
    { key: 'state', label: 'State' },
    { key: 'pincode', label: 'Pincode' },
    { key: 'country', label: 'Country' },
    { key: 'mobile', label: 'Mobile No.' },
  ] as const;

  readonly form = inject(NonNullableFormBuilder).group({
    address_line: ['', Validators.required],
    city: ['', Validators.required],
    state: ['', Validators.required],
    pincode: ['', Validators.required],
    country: ['India', Validators.required],
    mobile: ['', Validators.required],
  });

  ngOnInit(): void {
    const address = this.address();
    if (address) this.form.patchValue(address);
  }

  save(): void {
    if (this.form.invalid) return;
    this.saving.set(true);
    this.orders.saveAddress(this.form.getRawValue(), this.address()?._id)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: ({ message, data }) => {
          this.toast.success(message);
          this.saved.emit(data);
        },
        error: () => {},
      });
  }
}
