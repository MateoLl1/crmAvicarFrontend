import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environments } from '../../../../environments/environment';
import { Observable } from 'rxjs';
import { Paginated, QuickReply } from '../../interfaces/chat-metadata.interfaces';

@Injectable({ providedIn: 'root' })
export class QuickRepliesService {
  private http = inject(HttpClient);
  private base = `${environments.apiBaseUrl}/api/quick-replies`;

  search(params: {
    q?: string;
    channel_type?: string;
    channel_account_id?: number;
    visibility?: 'global' | 'restricted';
    locale?: string;
    is_active?: boolean;
    per_page?: number;
  }): Observable<Paginated<QuickReply>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v) !== '') p = p.set(k, String(v));
    });
    return this.http.get<Paginated<QuickReply>>(this.base, { params: p });
  }

  store(payload: Omit<QuickReply, 'id' | 'delete_at'>): Observable<{ data: QuickReply }> {
    return this.http.post<{ data: QuickReply }>(this.base, payload as any);
  }

  update(id: number, payload: Partial<QuickReply>): Observable<{ data: QuickReply }> {
    return this.http.patch<{ data: QuickReply }>(`${this.base}/${id}`, payload);
  }

  destroy(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }
}
