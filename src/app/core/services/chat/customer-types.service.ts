import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environments } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { CustomerType } from '../../interfaces/chat-metadata.interfaces';

@Injectable({ providedIn: 'root' })
export class CustomerTypesService {
  private http = inject(HttpClient);
  private base = `${environments.apiBaseUrl}/api/customer-types`;

  index(params?: { is_active?: boolean }): Observable<{ data: CustomerType[] }> {
    const q = params?.is_active === undefined ? '' : `?is_active=${params.is_active}`;
    return this.http.get<{ data: CustomerType[] }>(`${this.base}${q}`);
  }

  store(payload: Partial<CustomerType> & { name: string }): Observable<{ data: CustomerType }> {
    return this.http.post<{ data: CustomerType }>(this.base, payload);
  }

  update(id: number, payload: Partial<CustomerType>): Observable<{ data: CustomerType }> {
    return this.http.patch<{ data: CustomerType }>(`${this.base}/${id}`, payload);
  }

  destroy(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }
}
