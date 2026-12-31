import { signal } from '@angular/core';
import { Observable, Subscription, finalize } from 'rxjs';
import { PagedResponse, Product } from '../../core/models';

/** Loads products page by page. Starting a new list cancels the old request, so results never mix. */
export class ProductPager {
  readonly products = signal<Product[]>([]);
  readonly loading = signal(false);
  readonly total = signal(0);
  readonly hasMore = signal(false);

  private page = 0;
  private request?: Subscription;
  private load?: (page: number) => Observable<PagedResponse<Product>>;

  start(load: (page: number) => Observable<PagedResponse<Product>>): void {
    this.request?.unsubscribe();
    this.load = load;
    this.page = 0;
    this.products.set([]);
    this.total.set(0);
    this.next();
  }

  next(): void {
    if (!this.load || (this.page > 0 && (this.loading() || !this.hasMore()))) return;
    this.loading.set(true);
    const request = this.load(this.page + 1)
      .pipe(finalize(() => { if (this.request === request) this.loading.set(false); }))
      .subscribe({
        next: (response) => {
          this.page = response.page;
          this.products.update((list) => [...list, ...response.data]);
          this.total.set(response.totalCount);
          this.hasMore.set(response.page < response.totalPage);
        },
        error: () => this.hasMore.set(false),
      });
    this.request = request;
  }

  stop(): void {
    this.request?.unsubscribe();
  }
}
