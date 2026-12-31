import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, debounceTime, startWith, switchMap, tap } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { Product } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { ConfirmBoxComponent } from '../../shared/confirm-box.component';
import { IconComponent } from '../../shared/icon.component';
import { NoDataComponent } from '../../shared/no-data.component';
import { ImageUrlPipe } from '../../shared/pipes';
import { ProductFormComponent } from './product-form.component';

@Component({
  selector: 'app-product-admin',
  standalone: true,
  imports: [ConfirmBoxComponent, IconComponent, NoDataComponent, ImageUrlPipe, ProductFormComponent],
  templateUrl: './product-admin.component.html',
})
export class ProductAdminComponent {
  private readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);
  private readonly reload = new Subject<void>();

  readonly products = signal<Product[]>([]);
  readonly search = signal('');
  readonly page = signal(1);
  readonly totalPage = signal(1);
  readonly loaded = signal(false);
  readonly editing = signal<Product | null>(null);
  readonly deleting = signal<Product | null>(null);

  constructor() {
    this.reload.pipe(
      debounceTime(250),
      startWith(undefined),
      switchMap(() => this.catalog.searchProducts(this.search(), this.page(), 12).pipe(catchError(() => EMPTY))),
      tap(() => this.loaded.set(true)),
      takeUntilDestroyed(),
    ).subscribe((response) => {
      this.products.set(response.data);
      this.totalPage.set(Math.max(1, response.totalPage));
      // Deleting the last product on the last page leaves an empty page, so step back.
      if (this.page() > this.totalPage()) this.goTo(this.totalPage());
    });
  }

  searchFor(text: string): void {
    this.search.set(text);
    this.goTo(1);
  }

  goTo(page: number): void {
    this.page.set(page);
    this.reload.next();
  }

  productSaved(): void {
    this.editing.set(null);
    this.reload.next();
  }

  remove(): void {
    const product = this.deleting()!;
    this.deleting.set(null);
    this.catalog.deleteProduct(product._id).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.reload.next();
      },
      error: () => {},
    });
  }
}
