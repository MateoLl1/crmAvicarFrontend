import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { DepartureModel } from '../models/model.index';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class DepartureService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/departures`;

  constructor(private http: HttpClient) {}

  // Obtener todos con paginación, búsqueda y filtros
  getAll(
    page: number = 1,
    perPage: number = 5,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<DepartureModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<DepartureModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  // Obtener uno
  show(id: number): Observable<DepartureModel> {
    return this.http
      .get<ApiResponse<DepartureModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(departure: DepartureModel): Observable<DepartureModel> {
    return this.http
      .post<ApiResponse<DepartureModel>>(this.baseUrl, departure)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, departure: DepartureModel): Observable<DepartureModel> {
    return this.http
      .put<ApiResponse<DepartureModel>>(`${this.baseUrl}/${id}`, departure)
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
