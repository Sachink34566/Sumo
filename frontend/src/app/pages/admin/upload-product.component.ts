import { Component } from '@angular/core';
import { ProductFormComponent } from './product-form.component';

@Component({
  selector: 'app-upload-product',
  standalone: true,
  imports: [ProductFormComponent],
  template: `
    <h1 class="p-2 bg-white shadow-md font-semibold">Upload Product</h1>
    <app-product-form />
  `,
})
export class UploadProductComponent {}
