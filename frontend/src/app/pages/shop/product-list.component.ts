import { Component, DestroyRef, computed, effect, inject, input, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { idFromSlug } from '../../core/utils';
import { InViewDirective } from '../../shared/in-view.directive';
import { LoadingComponent } from '../../shared/loading.component';
import { NoDataComponent } from '../../shared/no-data.component';
import { ImageUrlPipe, SlugPipe } from '../../shared/pipes';
import { ProductCardComponent } from '../../shared/product-card.component';
import { ProductPager } from './product-pager';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [RouterLink, ImageUrlPipe, SlugPipe, InViewDirective, LoadingComponent, NoDataComponent, ProductCardComponent],
  template: `
    <section class="container mx-auto grid grid-cols-[90px,1fr] md:grid-cols-[200px,1fr] lg:grid-cols-[280px,1fr]">
      <nav class="sticky top-24 lg:top-20 h-[calc(100vh-96px)] lg:h-[calc(100vh-80px)] overflow-y-auto shadow-md bg-white py-2" aria-label="Sub categories">
        @for (sub of subCategories(); track sub._id) {
          <a [routerLink]="['/', category(), sub | slug]"
            class="p-2 flex flex-col lg:flex-row items-center lg:gap-4 border-b hover:bg-green-100"
            [class.bg-green-100]="sub._id === subCategoryId()">
            <img [src]="sub.image | imageUrl" alt="" class="w-14 h-14 object-scale-down" />
            <span class="text-xs lg:text-base text-center lg:text-left">{{ sub.name }}</span>
          </a>
        }
      </nav>
      <div>
        <h1 class="bg-white shadow-md p-4 font-semibold">{{ title() }}</h1>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 p-4 gap-4">
          @for (product of pager.products(); track product._id) { <app-product-card [product]="product" /> }
        </div>
        @if (pager.loading()) {
          <app-loading />
        } @else if (pager.hasMore()) {
          <div (appInView)="pager.next()" class="h-px"></div>
        } @else if (!pager.products().length) {
          <app-no-data text="No products here yet" />
        }
      </div>
    </section>
  `,
})
export class ProductListComponent {
  private readonly catalog = inject(CatalogService);

  /** Both come from the address: /<category>-<id>/<subCategory>-<id> */
  readonly category = input.required<string>();
  readonly subCategory = input.required<string>();

  readonly categoryId = computed(() => idFromSlug(this.category()));
  readonly subCategoryId = computed(() => idFromSlug(this.subCategory()));
  readonly subCategories = computed(() =>
    this.catalog.subCategories().filter((sub) => sub.category.some((c) => c._id === this.categoryId())));
  readonly title = computed(() => this.subCategories().find((sub) => sub._id === this.subCategoryId())?.name ?? '');
  readonly pager = new ProductPager();

  constructor() {
    effect(() => {
      const categoryId = this.categoryId();
      const subCategoryId = this.subCategoryId();
      untracked(() => this.pager.start((page) =>
        this.catalog.productsBySubCategory(categoryId, subCategoryId, page, 12)));
    }, { allowSignalWrites: true });
    inject(DestroyRef).onDestroy(() => this.pager.stop());
  }
}
