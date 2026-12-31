import { KeyValuePipe } from '@angular/common';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { CatalogService } from '../../core/catalog.service';
import { Category, Product } from '../../core/models';
import { ToastService } from '../../core/toast.service';
import { IconComponent } from '../../shared/icon.component';
import { ImageUploadComponent } from '../../shared/image-upload.component';
import { ImageUrlPipe } from '../../shared/pipes';
import { ViewImageComponent } from '../../shared/view-image.component';
import { CategoryPickerComponent } from './category-picker.component';

/** The product fields. Used by the "Upload Product" page and by the edit popup. */
@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [KeyValuePipe, ReactiveFormsModule, IconComponent, ImageUploadComponent, ImageUrlPipe, ViewImageComponent, CategoryPickerComponent],
  templateUrl: './product-form.component.html',
})
export class ProductFormComponent implements OnInit {
  readonly catalog = inject(CatalogService);
  private readonly toast = inject(ToastService);

  readonly product = input<Product>();
  readonly saved = output();

  readonly images = signal<string[]>([]);
  readonly categories = signal<Category[]>([]);
  readonly subCategories = signal<Category[]>([]);
  readonly details = signal<Record<string, string>>({});
  readonly viewing = signal('');
  readonly saving = signal(false);

  readonly form = inject(FormBuilder).group({
    name: ['', Validators.required],
    description: ['', Validators.required],
    unit: ['', Validators.required],
    stock: [null as number | null, [Validators.required, Validators.min(0)]],
    price: [null as number | null, [Validators.required, Validators.min(0.01)]],
    discount: [0 as number | null, [Validators.min(0), Validators.max(100)]],
  });

  ngOnInit(): void {
    const product = this.product();
    if (!product) return;
    this.form.patchValue(product);
    this.images.set(product.image);
    this.categories.set(product.category);
    this.subCategories.set(product.subCategory);
    this.details.set(product.more_details);
  }

  addImage(url: string): void {
    this.images.update((list) => [...list, url]);
  }

  removeImage(index: number): void {
    this.images.update((list) => list.filter((_, i) => i !== index));
  }

  setDetail(key: string, value: string): void {
    const name = key.trim();
    if (name) this.details.update((details) => ({ ...details, [name]: value }));
  }

  removeDetail(key: string): void {
    this.details.update(({ [key]: _, ...rest }) => rest);
  }

  save(): void {
    this.form.markAllAsTouched();
    const problem =
      this.form.invalid ? 'Please fill in all fields correctly'
      : !this.images().length ? 'Please upload at least one image'
      : !this.categories().length ? 'Please select a category'
      : !this.subCategories().length ? 'Please select a sub category'
      : '';
    if (problem) {
      this.toast.error(problem);
      return;
    }

    const value = this.form.getRawValue();
    this.saving.set(true);
    this.catalog.saveProduct({
      name: value.name!,
      description: value.description!,
      unit: value.unit!,
      stock: value.stock,
      price: value.price!,
      discount: value.discount,
      image: this.images(),
      category: this.categories(),
      subCategory: this.subCategories(),
      more_details: this.details(),
    }, this.product()?._id).pipe(finalize(() => this.saving.set(false))).subscribe({
      next: ({ message }) => {
        this.toast.success(message);
        if (!this.product()) this.clear();
        this.saved.emit();
      },
      error: () => {},
    });
  }

  private clear(): void {
    this.form.reset({ discount: 0 });
    this.images.set([]);
    this.categories.set([]);
    this.subCategories.set([]);
    this.details.set({});
  }
}
