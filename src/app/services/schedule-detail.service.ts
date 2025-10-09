import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { ScheduleDetailModel } from '../models/model.index';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ScheduleDetailService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/schedule-details`;
  constructor(private http: HttpClient) {}

  // Listado con paginación, orden y búsqueda
  getAll(
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    state: string = '1'
  ): Observable<ApiResponse<ScheduleDetailModel[]>> {
    let params = `?sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;

    return this.http.get<ApiResponse<ScheduleDetailModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  // Mostrar uno
  show(id: number): Observable<ScheduleDetailModel> {
    return this.http
      .get<ApiResponse<ScheduleDetailModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  getBySchedule(scheduleId: number): Observable<ApiResponse<ScheduleDetailModel[]>> {
    return this.http
      .get<ApiResponse<ScheduleDetailModel[]>>(`${this.baseUrl}/${scheduleId}/details`)

      .pipe(
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(scheduleDetail: ScheduleDetailModel): Observable<ScheduleDetailModel> {
    return this.http
      .post<ApiResponse<ScheduleDetailModel>>(this.baseUrl, scheduleDetail)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, scheduleDetail: ScheduleDetailModel): Observable<ScheduleDetailModel> {
    return this.http
      .put<ApiResponse<ScheduleDetailModel>>(`${this.baseUrl}/${id}`, scheduleDetail)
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
  // Horas asignadas
  getScheduleBusyMinutes(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/busy-hour/${id}`);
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
