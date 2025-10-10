import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { LeadModel } from '../models/lead.model';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class LeadService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/leads`;

  constructor(private http: HttpClient) {}

  // Obtener todos
  getAll(
    page: number = 1,
    perPage: number,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<LeadModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<LeadModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  // Mostrar uno
  show(id: number): Observable<LeadModel> {
    return this.http
      .get<ApiResponse<LeadModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(file: File, funnelStage: number): Observable<LeadModel> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('funnel_stage_id', funnelStage.toString());

    return this.http
      .post<ApiResponse<LeadModel>>(this.baseUrl, formData)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }


  // Actualizar
  update(id: number, lead: LeadModel): Observable<LeadModel> {
    return this.http
      .put<ApiResponse<LeadModel>>(`${this.baseUrl}/${id}`, lead)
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
