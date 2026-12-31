import { HttpClient } from '@angular/common/http';
import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { ApiResponse, CartItem } from './models';
import { finalPrice } from './utils';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly url = `${environment.apiUrl}/api/cart`;

  readonly items = signal<CartItem[]>([]);
  readonly totalQty = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  readonly totalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + finalPrice(item.productId) * item.quantity, 0));
  readonly originalPrice = computed(() =>
    this.items().reduce((sum, item) => sum + item.productId.price * item.quantity, 0));

  constructor() {
    // Loads the cart after login and empties it after logout.
    effect(() => {
      const loggedIn = this.auth.isLoggedIn();
      untracked(() => (loggedIn ? this.load() : this.items.set([])));
    }, { allowSignalWrites: true });
  }

  load(): void {
    this.http.get<ApiResponse<CartItem[]>>(`${this.url}/get`)
      .subscribe({ next: ({ data }) => this.items.set(data), error: () => {} });
  }

  add(productId: string): Observable<ApiResponse<CartItem>> {
    return this.http.post<ApiResponse<CartItem>>(`${this.url}/create`, { productId })
      .pipe(tap(({ data }) => this.items.update((items) => [...items, data])));
  }

  updateQty(id: string, qty: number): Observable<ApiResponse<CartItem>> {
    return this.http.put<ApiResponse<CartItem>>(`${this.url}/update-qty`, { _id: id, qty })
      .pipe(tap(({ data }) => this.items.update((items) => items.map((item) => (item._id === id ? data : item)))));
  }

  remove(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.url}/delete-cart-item`, { body: { _id: id } })
      .pipe(tap(() => this.items.update((items) => items.filter((item) => item._id !== id))));
  }
}
