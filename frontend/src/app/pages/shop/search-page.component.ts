import { Component, DestroyRef, effect, inject, input, untracked } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { CardLoadingComponent } from '../../shared/card-loading.component';
import { InViewDirective } from '../../shared/in-view.directive';
import { NoDataComponent } from '../../shared/no-data.component';
import { ProductCardComponent } from '../../shared/product-card.component';
import { ProductPager } from './product-pager';

@Component({
  selector: 'app-search-page',
  standalone: true,
  imports: [CardLoadingComponent, InViewDirective, NoDataComponent, ProductCardComponent],
  template: `
    <section class="bg-white container mx-auto p-4 min-h-[78vh]">
      <h1 class="font-semibold">Search Results: {{ pager.total() }}</h1>
      <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 py-4 gap-4">
        @for (product of pager.products(); track product._id) { <app-product-card [product]="product" /> }
        @if (pager.loading()) {
          @for (item of [1, 2, 3, 4, 5]; track item) { <app-card-loading /> }
        }
      </div>
      @if (pager.hasMore() && !pager.loading()) { <div (appInView)="pager.next()" class="h-px"></div> }
      @if (!pager.loading() && !pager.products().length) { <app-no-data text="No products found" /> }
    </section>
  `,
})
export class SearchPageComponent {
  /** Filled from the ?q= part of the address. */
  readonly q = input<string>();
  readonly pager = new ProductPager();

  constructor() {
    const catalog = inject(CatalogService);
    effect(() => {
      const search = this.q() ?? '';
      untracked(() => this.pager.start((page) => catalog.searchProducts(search, page, 15)));
    }, { allowSignalWrites: true });
    inject(DestroyRef).onDestroy(() => this.pager.stop());
  }
}
