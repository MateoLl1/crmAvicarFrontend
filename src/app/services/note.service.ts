import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import {FunnelStageModel, NoteModel} from '../models/model.index';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class NoteService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/notes`;

  constructor(private http: HttpClient) {}

  NoteByOpportunity(
    opportunityId: number,
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<FunnelStageModel[]>> {
    let params = `?state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http
      .get<ApiResponse<FunnelStageModel[]>>(`${this.baseUrl}/${opportunityId}/opportunities${params}`)
      .pipe(catchError(Handle.render));
  }

  // Obtener uno
  show(id: number): Observable<NoteModel> {
    return this.http
      .get<ApiResponse<NoteModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(note: NoteModel): Observable<NoteModel> {
    return this.http
      .post<ApiResponse<NoteModel>>(this.baseUrl, note)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, note: NoteModel): Observable<NoteModel> {
    return this.http
      .put<ApiResponse<NoteModel>>(`${this.baseUrl}/${id}`, note)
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

  exportExcel(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export/excel`, {
      responseType: 'blob'
    }).pipe(catchError(Handle.render));
  }

  exportPdf(): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/export/pdf`, {
      responseType: 'blob'
    }).pipe(catchError(Handle.render));
  }
}
