import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { ScheduleClassificationModel } from '../models/model.index';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ScheduleClassificationService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/schedule-classifications`;

  constructor(private http: HttpClient) {}

  // Listado con paginación, orden y búsqueda
  getAll(

    sortBy: string = 'id',
    sortOrder: string = 'asc',

  ): Observable<ApiResponse<ScheduleClassificationModel[]>> {
    let params = `?&sort_by=${sortBy}&sort_order=${sortOrder}`;

    return this.http.get<ApiResponse<ScheduleClassificationModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  // Mostrar uno
  show(id: number): Observable<ScheduleClassificationModel> {
    return this.http
      .get<ApiResponse<ScheduleClassificationModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(scheduleClassification: ScheduleClassificationModel): Observable<ScheduleClassificationModel> {
    return this.http
      .post<ApiResponse<ScheduleClassificationModel>>(this.baseUrl, scheduleClassification)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, scheduleClassification: ScheduleClassificationModel): Observable<ScheduleClassificationModel> {
    return this.http
      .put<ApiResponse<ScheduleClassificationModel>>(`${this.baseUrl}/${id}`, scheduleClassification)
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

  // Actualizar orden
  updateOrder(items: number[]): Observable<any> {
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
