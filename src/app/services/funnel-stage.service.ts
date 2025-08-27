import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { FunnelStageModel } from '../models/model.index';
import { Handle } from '../exceptions/handler';

@Injectable({
  providedIn: 'root'
})
export class FunnelStageService {

  private baseUrl = 'http://localhost:8000/api/funnel-stages';

  constructor(private http: HttpClient) {}

  // Obtener todos
  getAll(state: string = '1'): Observable<ApiResponse<FunnelStageModel[]>> {
    let params = `?state=${state}`;
    return this.http
      .get<ApiResponse<FunnelStageModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  // Obtener uno
  show(id: number): Observable<FunnelStageModel> {
    return this.http
      .get<ApiResponse<FunnelStageModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(stage: FunnelStageModel): Observable<FunnelStageModel> {
    return this.http
      .post<ApiResponse<FunnelStageModel>>(this.baseUrl, stage)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, stage: FunnelStageModel): Observable<FunnelStageModel> {
    return this.http
      .put<ApiResponse<FunnelStageModel>>(`${this.baseUrl}/${id}`, stage)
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
