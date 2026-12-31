import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, finalize, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { ApiResponse, Category, PagedResponse, Product, SubCategory } from './models';

export type ProductForm = Omit<Product, '_id' | 'category' | 'subCategory'> & {
  category: Pick<Category, '_id'>[];
  subCategory: Pick<Category, '_id'>[];
};

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api`;

  /** Sorted by name. Shared by the home page, the product lists and the admin forms. */
  readonly categories = signal<Category[]>([]);
  readonly subCategories = signal<SubCategory[]>([]);
  readonly loading = signal(false);

  loadCategories(): void {
    this.loading.set(true);
    this.http
      .get<ApiResponse<Category[]>>(`${this.api}/category/get`)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({ next: ({ data }) => this.categories.set(byName(data)), error: () => {} });
  }

  loadSubCategories(): void {
    this.http
      .post<ApiResponse<SubCategory[]>>(`${this.api}/subcategory/get`, {})
      .subscribe({ next: ({ data }) => this.subCategories.set(byName(data)), error: () => {} });
  }

  saveCategory(body: { name: string; image: string }, id?: string): Observable<ApiResponse> {
    const request = id
      ? this.http.put<ApiResponse>(`${this.api}/category/update`, { ...body, _id: id })
      : this.http.post<ApiResponse>(`${this.api}/category/add-category`, body);
    return request.pipe(tap(() => this.reload()));
  }

  deleteCategory(id: string): Observable<ApiResponse> {
    return this.http
      .delete<ApiResponse>(`${this.api}/category/delete`, { body: { _id: id } })
      .pipe(tap(() => this.reload()));
  }

  saveSubCategory(body: { name: string; image: string; category: Category[] }, id?: string): Observable<ApiResponse> {
    const request = id
      ? this.http.put<ApiResponse>(`${this.api}/subcategory/update`, { ...body, _id: id })
      : this.http.post<ApiResponse>(`${this.api}/subcategory/create`, body);
    return request.pipe(tap(() => this.reload()));
  }

  deleteSubCategory(id: string): Observable<ApiResponse> {
    return this.http
      .delete<ApiResponse>(`${this.api}/subcategory/delete`, { body: { _id: id } })
      .pipe(tap(() => this.reload()));
  }

  searchProducts(search: string, page: number, limit: number): Observable<PagedResponse<Product>> {
    return this.http.post<PagedResponse<Product>>(`${this.api}/product/search-product`, { search, page, limit });
  }

  productsByCategory(id: string): Observable<Product[]> {
    return this.http
      .post<ApiResponse<Product[]>>(`${this.api}/product/get-product-by-category`, { id })
      .pipe(map((response) => response.data));
  }

  productsBySubCategory(categoryId: string, subCategoryId: string, page: number, limit: number): Observable<PagedResponse<Product>> {
    return this.http.post<PagedResponse<Product>>(`${this.api}/product/get-pruduct-by-category-and-subcategory`, {
      categoryId, subCategoryId, page, limit,
    });
  }

  product(productId: string): Observable<Product> {
    return this.http
      .post<ApiResponse<Product>>(`${this.api}/product/get-product-details`, { productId })
      .pipe(map((response) => response.data));
  }

  saveProduct(body: ProductForm, id?: string): Observable<ApiResponse> {
    return id
      ? this.http.put<ApiResponse>(`${this.api}/product/update-product-details`, { ...body, _id: id })
      : this.http.post<ApiResponse>(`${this.api}/product/create`, body);
  }

  deleteProduct(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.api}/product/delete-product`, { body: { _id: id } });
  }

  /** Saves the image on the server and returns its path, for example "/uploads/ab12.png". */
  uploadImage(file: File): Observable<string> {
    const form = new FormData();
    form.append('image', file);
    return this.http
      .post<ApiResponse<{ url: string }>>(`${this.api}/file/upload`, form)
      .pipe(map((response) => response.data.url));
  }

  private reload(): void {
    this.loadCategories();
    this.loadSubCategories();
  }
}

function byName<T extends { name: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.name.localeCompare(b.name));
}
