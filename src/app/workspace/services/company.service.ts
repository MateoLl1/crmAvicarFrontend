import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, throwError, timeout } from 'rxjs';
import { Company } from '../../core/interfaces/company.interfaces';
import { environments } from '../../environments/environment.development';


@Injectable({ providedIn: 'root' })
export class CompanyService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environments.apiBaseUrl;
  private readonly apiUrl = `${this.baseUrl}/api/company`;

  getCompany(): Observable<Company> {
    return this.http.get<Company>(this.apiUrl).pipe(
      timeout(15000),
      catchError(err => throwError(() => err))
    );
  }

  updateCompany(id: number, payload: Partial<Company>, logoFile?: File): Observable<Company> {
    if (logoFile) {
      const fd = new FormData();
      for (const [k, v] of Object.entries(this.cleanPayload(payload))) {
        if (v != null) fd.append(k, String(v));
      }
      fd.append('logo', logoFile, logoFile.name);
      fd.append('_method', 'PUT');

      return this.http.post<Company>(`${this.apiUrl}/${id}`, fd).pipe(
        timeout(15000),
        catchError(err => throwError(() => err))
      );
    }

    return this.http.put<Company>(`${this.apiUrl}/${id}`, payload).pipe(
      timeout(15000),
      catchError(err => throwError(() => err))
    );
  }

  private cleanPayload<T extends object>(obj: T): Partial<T> {
    const { id, pivot, created_at, updated_at, deleted_at, ...rest } = obj as any;
    return rest;
  }
}
