import { Component, inject, signal } from '@angular/core';
import { CatalogService } from '../../core/catalog.service';
import { SubCategory } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { ConfirmBoxComponent } from '../../shared/confirm-box.component';
import { IconComponent } from '../../shared/icon.component';
import { NoDataComponent } from '../../shared/no-data.component';
import { ImageUrlPipe } from '../../shared/pipes';
import { ViewImageComponent } from '../../shared/view-image.component';
import { CategoryFormComponent } from './category-form.component';

@Component({
  selector: 'app-sub-category-page',
  standalone: true,
  imports: [ConfirmBoxComponent, IconComponent, NoDataComponent, ImageUrlPipe, ViewImageComponent, CategoryFormComponent],
  template: `
    <div class="p-2 bg-white shadow-md flex items-center justify-between">
      <h1 class="font-semibold">Sub Category</h1>
      <button type="button" (click)="open()" class="btn-outline">Add Sub Category</button>
    </div>
    <div class="overflow-auto p-2">
      <table class="w-full border-collapse">
        <thead class="bg-black text-white">
          <tr>
            @for (heading of ['Sr.No', 'Name', 'Image', 'Category', 'Action']; track heading) {
              <th class="border px-2 py-1 whitespace-nowrap">{{ heading }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (item of catalog.subCategories(); track item._id) {
            <tr>
              <td class="border px-2 py-1">{{ $index + 1 }}</td>
              <td class="border px-2 py-1 whitespace-nowrap">{{ item.name }}</td>
              <td class="border px-2 py-1">
                <button type="button" (click)="viewing.set(item.image)" class="block mx-auto" [attr.aria-label]="'View image of ' + item.name">
                  <img [src]="item.image | imageUrl" alt="" class="w-8 h-8 object-scale-down" />
                </button>
              </td>
              <td class="border px-2 py-1">
                @for (category of item.category; track category._id) {
                  <span class="shadow-md px-1 mr-1 inline-block whitespace-nowrap">{{ category.name }}</span>
                }
              </td>
              <td class="border px-2 py-1">
                <div class="flex justify-center gap-3">
                  <button type="button" (click)="open(item)" class="p-2 bg-green-100 rounded-full hover:text-green-600 flex" aria-label="Edit">
                    <app-icon name="edit" [size]="20" /></button>
                  <button type="button" (click)="deleting.set(item)" class="p-2 bg-red-100 rounded-full text-red-500 hover:text-red-600 flex" aria-label="Delete">
                    <app-icon name="delete" [size]="20" /></button>
                </div>
              </td>
            </tr>
          }
        </tbody>
      </table>
      @if (!catalog.subCategories().length) { <app-no-data /> }
    </div>
    @if (formOpen()) { <app-category-form [isSub]="true" [item]="editing()" (closed)="formOpen.set(false)" /> }
    @if (viewing()) { <app-view-image [url]="viewing()" (closed)="viewing.set('')" /> }
    @if (deleting()) { <app-confirm-box (confirmed)="remove()" (cancelled)="deleting.set(null)" /> }
  `,
})
export class SubCategoryPageComponent {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly formOpen = signal(false);
  readonly editing = signal<SubCategory | undefined>(undefined);
  readonly deleting = signal<SubCategory | null>(null);
  readonly viewing = signal('');

  open(item?: SubCategory): void {
    this.editing.set(item);
    this.formOpen.set(true);
  }

  remove(): void {
    const item = this.deleting()!;
    this.deleting.set(null);
    this.catalog.deleteSubCategory(item._id)
      .subscribe({ next: ({ message }) => this.toast.success(message), error: () => {} });
  }
}
