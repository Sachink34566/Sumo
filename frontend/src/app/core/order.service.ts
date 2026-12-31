import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Address, ApiResponse, Order } from './models';

export type AddressForm = Omit<Address, '_id' | 'status'>;

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly api = `${environment.apiUrl}/api`;

  addresses(): Observable<Address[]> {
    return this.http.get<ApiResponse<Address[]>>(`${this.api}/address/get`).pipe(map((response) => response.data));
  }

  saveAddress(body: AddressForm, id?: string): Observable<ApiResponse<Address>> {
    return id
      ? this.http.put<ApiResponse<Address>>(`${this.api}/address/update`, { ...body, _id: id })
      : this.http.post<ApiResponse<Address>>(`${this.api}/address/create`, body);
  }

  removeAddress(id: string): Observable<ApiResponse> {
    return this.http.delete<ApiResponse>(`${this.api}/address/disable`, { body: { _id: id } });
  }

  orders(): Observable<Order[]> {
    return this.http.get<ApiResponse<Order[]>>(`${this.api}/order/order-list`).pipe(map((response) => response.data));
  }

  cashOnDelivery(addressId: string): Observable<ApiResponse> {
    return this.http.post<ApiResponse>(`${this.api}/order/cash-on-delivery`, { addressId });
  }

  onlinePayment(addressId: string): Observable<ApiResponse<{ id: string; url: string }>> {
    return this.http.post<ApiResponse<{ id: string; url: string }>>(`${this.api}/order/checkout`, { addressId });
  }
}
