import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {catchError, map, Observable} from 'rxjs';
import {AmountModel, ApiResponse} from '../models/model.index';
import {Handle} from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class AmountService {


  constructor(private http: HttpClient) {}
  private readonly baseUrl = `${environments.apiBaseUrl}/api/company`;

  getAll(
    page: number = 1,
    perPage: number = 5,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<AmountModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<AmountModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }
  show(id: number): Observable<AmountModel> {
    return this.http
      .get<ApiResponse<AmountModel>>(`${this.baseUrl}/${id}`)
      .pipe(map(response => response.data),
        catchError(Handle.render));
  }

  // Crear nuevo
  store(amount: AmountModel): Observable<AmountModel> {
    return this.http
      .post<ApiResponse<AmountModel>>(this.baseUrl, amount)
      .pipe(map(response => response.data),
        catchError(Handle.render));
  }

  // Actualizar
  update(id: number, amount: AmountModel): Observable<AmountModel> {
    return this.http
      .put<ApiResponse<AmountModel>>(`${this.baseUrl}/${id}`, amount)
      .pipe(map(response => response.data),
        catchError(Handle.render));
  }

  // Eliminar
  delete(id: number): Observable<void> {
    return this.http
      .delete<ApiResponse<null>>(`${this.baseUrl}/${id}`)
      .pipe(map(() => void 0),
        catchError(Handle.render));
  }

  changeState(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<null>>(`${this.baseUrl}/${id}/state`, {})
      .pipe(map(() => void 0),
        catchError(Handle.render));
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




