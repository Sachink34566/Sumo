import { KeyValuePipe } from '@angular/common';
import { Component, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { EMPTY, catchError, switchMap, tap } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { Product } from '../../core/models';
import { idFromSlug } from '../../core/utils';
import { AddToCartButtonComponent } from '../../shared/add-to-cart-button.component';
import { LoadingComponent } from '../../shared/loading.component';
import { NoDataComponent } from '../../shared/no-data.component';
import { FinalPricePipe, ImageUrlPipe, RupeesPipe } from '../../shared/pipes';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [KeyValuePipe, AddToCartButtonComponent, LoadingComponent, NoDataComponent, FinalPricePipe, ImageUrlPipe, RupeesPipe],
  templateUrl: './product-details.component.html',
})
export class ProductDetailsComponent {
  private readonly catalog = inject(CatalogService);

  readonly product = input.required<string>();
  readonly data = signal<Product | null>(null);
  readonly notFound = signal(false);
  readonly imageIndex = signal(0);

  readonly reasons = [
    { image: 'images/minute-delivery.png', title: 'Superfast Delivery', text: 'Get your order delivered to your doorstep at the earliest from dark stores near you.' },
    { image: 'images/best-prices.png', title: 'Best Prices & Offers', text: 'Best price destination with offers directly from the manufacturers.' },
    { image: 'images/wide-assortment.png', title: 'Wide Assortment', text: 'Choose from 5000+ products across food, personal care, household & other categories.' },
  ];

  constructor() {
    toObservable(this.product).pipe(
      tap(() => {
        this.data.set(null);
        this.notFound.set(false);
        this.imageIndex.set(0);
      }),
      switchMap((slug) => this.catalog.product(idFromSlug(slug)).pipe(
        catchError(() => {
          this.notFound.set(true);
          return EMPTY;
        }),
      )),
      takeUntilDestroyed(),
    ).subscribe((product) => this.data.set(product));
  }
}
