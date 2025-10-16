import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environments } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { LeadLabel } from '../../interfaces/chat-metadata.interfaces';

@Injectable({ providedIn: 'root' })
export class LeadLabelsService {
  private http = inject(HttpClient);
  private base = `${environments.apiBaseUrl}/api/lead-labels`;

  index(params?: { is_active?: boolean }): Observable<{ data: LeadLabel[] }> {
    const q = params?.is_active === undefined ? '' : `?is_active=${params.is_active}`;
    return this.http.get<{ data: LeadLabel[] }>(`${this.base}${q}`);
  }

  store(payload: Partial<LeadLabel> & { name: string }): Observable<{ data: LeadLabel }> {
    return this.http.post<{ data: LeadLabel }>(this.base, payload);
  }

  update(id: number, payload: Partial<LeadLabel>): Observable<{ data: LeadLabel }> {
    return this.http.patch<{ data: LeadLabel }>(`${this.base}/${id}`, payload);
  }

  destroy(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }
}
