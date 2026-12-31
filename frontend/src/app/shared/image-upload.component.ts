import { Component, inject, output, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { CatalogService } from '../core/catalog.service';
import { IconComponent } from './icon.component';
import { LoadingComponent } from './loading.component';

/** Uploads one image and gives back its saved path. Used by the category, subcategory and product forms. */
@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [IconComponent, LoadingComponent],
  template: `
    <label class="bg-blue-50 h-24 px-6 border rounded flex flex-col justify-center items-center cursor-pointer
      hover:border-primary-200 focus-within:border-primary-200">
      @if (uploading()) {
        <app-loading />
      } @else {
        <app-icon name="upload" [size]="35" />
        <span>Upload Image</span>
      }
      <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" class="sr-only"
        [disabled]="uploading()" (change)="upload($event)" />
    </label>
  `,
})
export class ImageUploadComponent {
  private readonly catalog = inject(CatalogService);
  readonly uploaded = output<string>();
  readonly uploading = signal(false);

  upload(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ''; // lets the user choose the same file again
    if (!file) return;

    this.uploading.set(true);
    this.catalog.uploadImage(file)
      .pipe(finalize(() => this.uploading.set(false)))
      .subscribe({ next: (url) => this.uploaded.emit(url), error: () => {} });
  }
}
