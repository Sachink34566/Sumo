import { Component, ElementRef, OnInit, inject, input, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { Category, Product } from '../../core/models';
import { CardLoadingComponent } from '../../shared/card-loading.component';
import { IconComponent } from '../../shared/icon.component';
import { ProductCardComponent } from '../../shared/product-card.component';

@Component({
  selector: 'app-category-products',
  standalone: true,
  imports: [RouterLink, CardLoadingComponent, IconComponent, ProductCardComponent],
  template: `
    @if (loading() || products().length) {
      <div class="container mx-auto p-4 flex items-center justify-between gap-4">
        <h2 class="font-semibold text-lg md:text-xl">{{ category().name }}</h2>
        @if (link()) { <a [routerLink]="link()" class="text-green-600 hover:text-green-400">See All</a> }
      </div>
      <div class="relative container mx-auto flex items-center">
        <div #list class="flex gap-4 md:gap-6 lg:gap-8 px-4 w-full overflow-x-auto scrollbar-none scroll-smooth">
          @if (loading()) {
            @for (item of [1, 2, 3, 4, 5, 6]; track item) { <app-card-loading /> }
          }
          @for (product of products(); track product._id) {
            <app-product-card [product]="product" class="w-36 lg:w-52 shrink-0" />
          }
        </div>
        @if (products().length > 5) {
          <button type="button" (click)="scroll(-1)" aria-label="Scroll left"
            class="hidden lg:flex absolute left-0 bg-white hover:bg-gray-100 shadow-lg p-2 rounded-full"><app-icon name="angleLeft" /></button>
          <button type="button" (click)="scroll(1)" aria-label="Scroll right"
            class="hidden lg:flex absolute right-0 bg-white hover:bg-gray-100 shadow-lg p-2 rounded-full"><app-icon name="angleRight" /></button>
        }
      </div>
    }
  `,
})
export class CategoryProductsComponent implements OnInit {
  private readonly catalog = inject(CatalogService);
  private readonly list = viewChild<ElementRef<HTMLElement>>('list');

  readonly category = input.required<Category>();
  readonly link = input<string[] | null>(null);
  readonly products = signal<Product[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.catalog.productsByCategory(this.category()._id).pipe(finalize(() => this.loading.set(false)))
      .subscribe({ next: (products) => this.products.set(products), error: () => {} });
  }

  scroll(direction: 1 | -1): void {
    this.list()?.nativeElement.scrollBy({ left: direction * 400 });
  }
}
