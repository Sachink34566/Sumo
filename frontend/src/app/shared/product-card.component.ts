import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../core/models';
import { AddToCartButtonComponent } from './add-to-cart-button.component';
import { FinalPricePipe, ImageUrlPipe, RupeesPipe, SlugPipe } from './pipes';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [RouterLink, AddToCartButtonComponent, FinalPricePipe, ImageUrlPipe, RupeesPipe, SlugPipe],
  host: { class: 'block' },
  template: `
    <article class="h-full border p-2 lg:p-4 flex flex-col gap-1 lg:gap-3 min-w-36 lg:min-w-52 rounded bg-white">
      <a [routerLink]="['/product', product() | slug]" class="grid gap-1 lg:gap-3">
        <div class="h-24 lg:h-32 w-full rounded overflow-hidden">
          <img [src]="product().image[0] | imageUrl" [alt]="product().name" loading="lazy" class="w-full h-full object-scale-down" />
        </div>
        <div class="flex items-center gap-1 text-xs">
          <span class="rounded px-2 text-green-600 bg-green-50">10 min</span>
          @if (product().discount) {
            <span class="text-green-600 bg-green-100 px-2 rounded-full">{{ product().discount }}% discount</span>
          }
        </div>
        <h3 class="font-medium text-sm lg:text-base line-clamp-2">{{ product().name }}</h3>
        <p class="text-sm lg:text-base">{{ product().unit }}</p>
      </a>
      <div class="mt-auto flex items-center justify-between gap-1 lg:gap-3 text-sm lg:text-base">
        <span class="font-semibold">{{ product() | finalPrice | rupees }}</span>
        @if (product().stock === 0) {
          <span class="text-red-500 text-sm">Out of stock</span>
        } @else {
          <app-add-to-cart-button [product]="product()" />
        }
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<Product>();
}
