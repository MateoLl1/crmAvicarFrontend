import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { ScheduleModel } from '../models/model.index';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ScheduleService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/schedules`;

  constructor(private http: HttpClient) {}

  // Listado con paginación, orden y búsqueda
    getAll(
    page: number = 1,
    perPage: number,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<ScheduleModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<ScheduleModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }


  // Mostrar uno
  show(id: number): Observable<ScheduleModel> {
    return this.http
      .get<ApiResponse<ScheduleModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(schedule: ScheduleModel): Observable<ScheduleModel> {
    return this.http
      .post<ApiResponse<ScheduleModel>>(this.baseUrl, schedule)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, schedule: ScheduleModel): Observable<ScheduleModel> {
    return this.http
      .put<ApiResponse<ScheduleModel>>(`${this.baseUrl}/${id}`, schedule)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Eliminar
  delete(id: number): Observable<void> {
    console.log(`${this.baseUrl}/${id}`)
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

  ItemSelected(): Observable<ApiResponse<ScheduleModel[]>> {
    return this.http.get<ApiResponse<ScheduleModel[]>>(`${this.baseUrl}/schedules-all`)
      .pipe(catchError(Handle.render));
  }

  assignSchedule(userId: number, payload: { schedule_id: number; tolerance?: number; state?: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/${userId}/assign-schedule`, payload)
      .pipe(catchError(Handle.render));
  }

  updateAssignedSchedule(userId: number, scheduleId: number, payload: { tolerance?: number; state?: string }): Observable<any> {
    return this.http.put(`${this.baseUrl}/${userId}/${scheduleId}/update-schedule`, payload)
      .pipe(catchError(Handle.render));
  }

  deleteAssignedSchedule(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/assignments/${id}`)
      .pipe(catchError(Handle.render));
  }
}
