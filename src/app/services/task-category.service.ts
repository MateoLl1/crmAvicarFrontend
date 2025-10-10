import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { TaskCategoryModel } from '../models/model.index'; // 👈 tu modelo
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class TaskCategoryService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/task-categories`;

  constructor(private http: HttpClient) {}

  getAll(
    page: number = 1,
    perPage: number = 5,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<TaskCategoryModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<TaskCategoryModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  show(id: number): Observable<TaskCategoryModel> {
    return this.http
      .get<ApiResponse<TaskCategoryModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(taskCategory: TaskCategoryModel): Observable<TaskCategoryModel> {
    return this.http
      .post<ApiResponse<TaskCategoryModel>>(this.baseUrl, taskCategory)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, taskCategory: TaskCategoryModel): Observable<TaskCategoryModel> {
    return this.http
      .put<ApiResponse<TaskCategoryModel>>(`${this.baseUrl}/${id}`, taskCategory)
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
