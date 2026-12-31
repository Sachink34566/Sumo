import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/catalog.service';
import { Category } from '../../core/models';
import { toSlug } from '../../core/utils';
import { NoDataComponent } from '../../shared/no-data.component';
import { ImageUrlPipe } from '../../shared/pipes';
import { CategoryProductsComponent } from './category-products.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, ImageUrlPipe, CategoryProductsComponent, NoDataComponent],
  template: `
    <section class="bg-white pb-6">
      <picture class="block container mx-auto min-h-48 bg-blue-100 rounded">
        <source media="(min-width: 1024px)" srcset="images/banner.jpg" />
        <img src="images/banner-mobile.jpg" alt="Offers" class="w-full" />
      </picture>

      <div class="container mx-auto px-4 my-2 grid grid-cols-5 md:grid-cols-8 lg:grid-cols-10 gap-2">
        @if (catalog.loading() && !catalog.categories().length) {
          @for (item of placeholders; track item) {
            <div class="rounded p-4 min-h-36 grid gap-2 shadow animate-pulse">
              <div class="bg-blue-100 min-h-24 rounded"></div>
              <div class="bg-blue-100 h-8 rounded"></div>
            </div>
          }
        } @else {
          @for (category of catalog.categories(); track category._id) {
            <a [routerLink]="linkFor(category)">
              <img [src]="category.image | imageUrl" [alt]="category.name" class="w-full h-full object-scale-down" />
            </a>
          }
        }
      </div>

      @for (category of catalog.categories(); track category._id) {
        <app-category-products [category]="category" [link]="linkFor(category)" />
      } @empty {
        @if (!catalog.loading()) { <app-no-data text="No products yet" /> }
      }
    </section>
  `,
})
export class HomeComponent {
  readonly catalog = inject(CatalogService);
  readonly placeholders = Array.from({ length: 10 }, (_, index) => index);

  /** Opens the first subcategory. Null (no link) when the category has none yet. */
  linkFor(category: Category): string[] | null {
    const sub = this.catalog.subCategories().find((item) => item.category.some((c) => c._id === category._id));
    return sub ? ['/', toSlug(category.name, category._id), toSlug(sub.name, sub._id)] : null;
  }
}
