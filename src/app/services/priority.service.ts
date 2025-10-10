import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { PriorityModel } from '../models/model.index';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class PriorityService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/priorities`;

  constructor(private http: HttpClient) {}

  getAll(
    page: number = 1,
    perPage: number,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<PriorityModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<PriorityModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  show(id: number): Observable<PriorityModel> {
    return this.http
      .get<ApiResponse<PriorityModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(priority: PriorityModel): Observable<PriorityModel> {
    return this.http
      .post<ApiResponse<PriorityModel>>(this.baseUrl, priority)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, priority: PriorityModel): Observable<PriorityModel> {
    return this.http
      .put<ApiResponse<PriorityModel>>(`${this.baseUrl}/${id}`, priority)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Eliminar
  delete(id: number): Observable<void> {
    return this.http
      .delete<ApiResponse<null>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(() => void 0),
        catchError(Handle.render)
      );
  }

  // Cambiar estado
  changeState(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<null>>(`${this.baseUrl}/${id}/state`, {})
      .pipe(
        map(() => void 0),
        catchError(Handle.render)
      );
  }

  updateOrder(items: number[]) {
    // Filtramos posibles undefined
    const validItems = items.filter((id): id is number => !!id);
    return this.http.post<any>(`${this.baseUrl}/update-order`, { items: validItems });
  }

  // Export Excel
  exportExcel(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export/excel`, {
      responseType: 'blob'
    }).pipe(catchError(Handle.render));
  }

// Export PDF
  exportPdf(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export/pdf`, {
      responseType: 'blob'
    }).pipe(catchError(Handle.render));
  }
}
