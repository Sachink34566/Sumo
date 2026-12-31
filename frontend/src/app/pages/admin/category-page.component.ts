import { Component, inject, signal } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { Category } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { ConfirmBoxComponent } from '../../shared/confirm-box.component';
import { NoDataComponent } from '../../shared/no-data.component';
import { ImageUrlPipe } from '../../shared/pipes';
import { CategoryFormComponent } from './category-form.component';

@Component({
  selector: 'app-category-page',
  standalone: true,
  imports: [ConfirmBoxComponent, NoDataComponent, ImageUrlPipe, CategoryFormComponent],
  template: `
    <div class="p-2 bg-white shadow-md flex items-center justify-between">
      <h1 class="font-semibold">Category</h1>
      <button type="button" (click)="open()" class="btn-outline">Add Category</button>
    </div>
    <div class="p-4 grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-4">
      @for (category of catalog.categories(); track category._id) {
        <div class="rounded shadow-md p-2 grid gap-2">
          <img [src]="category.image | imageUrl" [alt]="category.name" class="w-full h-36 object-scale-down" />
          <p class="text-center text-sm font-medium truncate">{{ category.name }}</p>
          <div class="flex gap-2 text-sm">
            <button type="button" (click)="open(category)" class="flex-1 bg-green-100 hover:bg-green-200 text-green-700 font-medium py-1 rounded">Edit</button>
            <button type="button" (click)="deleting.set(category)" class="flex-1 bg-red-100 hover:bg-red-200 text-red-600 font-medium py-1 rounded">Delete</button>
          </div>
        </div>
      }
    </div>
    @if (!catalog.categories().length && !catalog.loading()) { <app-no-data /> }
    @if (formOpen()) { <app-category-form [item]="editing()" (closed)="formOpen.set(false)" /> }
    @if (deleting()) { <app-confirm-box (confirmed)="remove()" (cancelled)="deleting.set(null)" /> }
  `,
})
export class CategoryPageComponent {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly formOpen = signal(false);
  readonly editing = signal<Category | undefined>(undefined);
  readonly deleting = signal<Category | null>(null);

  open(category?: Category): void {
    this.editing.set(category);
    this.formOpen.set(true);
  }

  remove(): void {
    const category = this.deleting()!;
    this.deleting.set(null);
    this.catalog.deleteCategory(category._id)
      .subscribe({ next: ({ message }) => this.toast.success(message), error: () => {} });
  }
}
