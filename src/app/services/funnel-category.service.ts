import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { FunnelCategoryModel } from '../models/funnel-category.model';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class FunnelCategoryService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/funnel-categories`;

  constructor(private http: HttpClient) {}

  // Listar con paginación y filtros
  getAll(
    page: number = 1,
    perPage: number = 5,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<FunnelCategoryModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<FunnelCategoryModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  // Mostrar uno
  show(id: number): Observable<FunnelCategoryModel> {
    return this.http
      .get<ApiResponse<FunnelCategoryModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(item: FunnelCategoryModel): Observable<FunnelCategoryModel> {
    return this.http
      .post<ApiResponse<FunnelCategoryModel>>(this.baseUrl, item)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, item: FunnelCategoryModel): Observable<FunnelCategoryModel> {
    return this.http
      .put<ApiResponse<FunnelCategoryModel>>(`${this.baseUrl}/${id}`, item)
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

  // Cambiar estado (activar/inactivar)
  changeState(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<null>>(`${this.baseUrl}/${id}/state`, {})
      .pipe(
        map(() => void 0),
        catchError(Handle.render)
      );
  }

  // Exportar a Excel
  exportExcel(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export/excel`, {
      responseType: 'blob'
    }).pipe(catchError(Handle.render));
  }

  // Exportar a PDF
  exportPdf(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export/pdf`, {
      responseType: 'blob'
    }).pipe(catchError(Handle.render));
  }

}
