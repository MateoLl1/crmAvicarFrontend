import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environments } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import {
  ClientCustomerTypeShowParams,
  ClientCustomerTypeUpdatePayload,
  ClientLabelsAttachPayload,
  ClientLabelsDetachPayload,
  ClientLabelsIndexParams,
  CustomerType,
  LeadLabel
} from '../../interfaces/chat-metadata.interfaces';

@Injectable({ providedIn: 'root' })
export class ClientTaggingService {
  private http = inject(HttpClient);
  private base = `${environments.apiBaseUrl}/api`;

  showCustomerType(params: ClientCustomerTypeShowParams): Observable<{ data: CustomerType | null }> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => (p = p.set(k, String(v))));
    return this.http.get<{ data: CustomerType | null }>(`${this.base}/clients/customer-type`, { params: p });
  }

  updateCustomerType(payload: ClientCustomerTypeUpdatePayload): Observable<{ data: any }> {
    return this.http.patch<{ data: any }>(`${this.base}/clients/customer-type`, payload);
  }

  getLabels(params: ClientLabelsIndexParams): Observable<{ data: LeadLabel[] }> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => (p = p.set(k, String(v))));
    return this.http.get<{ data: LeadLabel[] }>(`${this.base}/clients/labels`, { params: p });
  }

  attachLabels(payload: ClientLabelsAttachPayload): Observable<{ data: any[] }> {
    return this.http.post<{ data: any[] }>(`${this.base}/clients/labels`, payload);
  }

  detachLabel(payload: ClientLabelsDetachPayload): Observable<{ message: string }> {
    return this.http.request<{ message: string }>('DELETE', `${this.base}/clients/labels`, { body: payload });
  }
}
