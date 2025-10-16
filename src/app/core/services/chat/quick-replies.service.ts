import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environments } from '../../../../environments/environment';
import { Observable, EMPTY, expand, map, reduce } from 'rxjs';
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
    page?: number;
  }): Observable<Paginated<QuickReply>> {
    let p = new HttpParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && String(v) !== '') p = p.set(k, String(v));
    });
    return this.http.get<Paginated<QuickReply>>(this.base, { params: p });
  }

  listAll(params: {
    channel_type?: string;
    channel_account_id?: number;
    visibility?: 'global' | 'restricted';
    locale?: string;
    is_active?: boolean;
    per_page?: number;
  }): Observable<QuickReply[]> {
    const perPage = params.per_page ?? 200;
    const fetchPage = (page: number) => {
      return this.search({ ...params, per_page: perPage, page });
    };
    return fetchPage(1).pipe(
      expand(r => (r.meta && r.meta.current_page < r.meta.last_page) ? fetchPage(r.meta.current_page + 1) : EMPTY),
      map(r => r.data || []),
      reduce((acc, cur) => acc.concat(cur), [] as QuickReply[])
    );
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
