import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { Category, SubCategory } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icon.component';
import { ImageUploadComponent } from '../../shared/image-upload.component';
import { ImageUrlPipe } from '../../shared/pipes';
import { CategoryPickerComponent } from './category-picker.component';

/** Adds or edits a category. With [isSub]="true" it does the same for a subcategory. */
@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [FormsModule, IconComponent, ImageUploadComponent, ImageUrlPipe, CategoryPickerComponent],
  template: `
    <section class="overlay" role="dialog" aria-modal="true">
      <div class="dialog max-w-3xl">
        <div class="flex items-center justify-between">
          <h2 class="font-semibold">{{ item() ? 'Edit' : 'Add' }} {{ isSub() ? 'Sub Category' : 'Category' }}</h2>
          <button type="button" (click)="closed.emit()" aria-label="Close"><app-icon name="close" [size]="25" /></button>
        </div>
        <form class="my-3 grid gap-3" (ngSubmit)="save()">
          <div class="grid gap-1">
            <label for="categoryName">Name</label>
            <input type="text" id="categoryName" name="name" [(ngModel)]="name" placeholder="Enter name" class="field" />
          </div>
          <div class="grid gap-1">
            <p>Image</p>
            <div class="flex gap-4 items-center">
              <div class="border bg-blue-50 h-36 w-36 flex items-center justify-center rounded">
                @if (image()) {
                  <img [src]="image() | imageUrl" alt="Selected image" class="w-full h-full object-scale-down" />
                } @else {
                  <p class="text-sm text-neutral-500">No Image</p>
                }
              </div>
              <app-image-upload (uploaded)="image.set($event)" />
            </div>
          </div>
          @if (isSub()) {
            <app-category-picker label="Category" [options]="catalog.categories()" [(selected)]="categories" />
          }
          <button class="btn-primary" [disabled]="!valid() || saving()">Save</button>
        </form>
      </div>
    </section>
  `,
})
export class CategoryFormComponent implements OnInit {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly item = input<Category | SubCategory>();
  readonly isSub = input(false);
  readonly closed = output();

  readonly name = signal('');
  readonly image = signal('');
  readonly categories = signal<Category[]>([]);
  readonly saving = signal(false);
  readonly valid = computed(() =>
    !!this.name().trim() && !!this.image() && (!this.isSub() || this.categories().length > 0));

  ngOnInit(): void {
    const item = this.item();
    if (!item) return;
    this.name.set(item.name);
    this.image.set(item.image);
    if ('category' in item) this.categories.set(item.category);
  }

  save(): void {
    if (!this.valid()) return;
    const body = { name: this.name(), image: this.image() };
    const id = this.item()?._id;
    const request = this.isSub()
      ? this.catalog.saveSubCategory({ ...body, category: this.categories() }, id)
      : this.catalog.saveCategory(body, id);

    this.saving.set(true);
    request.pipe(finalize(() => this.saving.set(false))).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        this.closed.emit();
      },
      error: () => {},
    });
  }
}
