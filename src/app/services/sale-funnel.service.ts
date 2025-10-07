import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { SaleFunnelModel } from '../models/sale-funnel.model';
import { Handle } from '../exceptions/handler';
import {FunnelStageModel} from '../models/funnel-stage.model';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class SaleFunnelService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/sale-funnels`;

  constructor(private http: HttpClient) {}

  // Obtener todos
  getAll(
    state: string = '1'
  ): Observable<ApiResponse<SaleFunnelModel[]>> {
    let params = `?state=${state}`;
    return this.http.get<ApiResponse<SaleFunnelModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  stageBySaleFunnel(
    saleFunnelId: number,
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<FunnelStageModel[]>> {
    let params = `?state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http
      .get<ApiResponse<FunnelStageModel[]>>(`${this.baseUrl}/${saleFunnelId}/stages${params}`)
      .pipe(catchError(Handle.render));
  }

  // Obtener uno
  show(id: number): Observable<SaleFunnelModel> {
    return this.http
      .get<ApiResponse<SaleFunnelModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Crear nuevo
  store(funnel: SaleFunnelModel): Observable<SaleFunnelModel> {
    return this.http
      .post<ApiResponse<SaleFunnelModel>>(this.baseUrl, funnel)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  // Actualizar
  update(id: number, funnel: SaleFunnelModel): Observable<SaleFunnelModel> {
    return this.http
      .put<ApiResponse<SaleFunnelModel>>(`${this.baseUrl}/${id}`, funnel)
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
  // Observable<ApiResponse<LeadModel[]>
  opportunitiesByFunnel({
                          id = 1,
                          page = 1,
                          perPage = 10,
                          sortBy = 'id',
                          sortOrder = 'asc',
                          search = '',
                          state = '1',
                          all = false
                        }: {
    id: number,
    page?: number,
    perPage?: number,
    sortBy?: string,
    sortOrder?: string,
    search?: string,
    state?: string,
    all?: boolean
  }): Observable<ApiResponse<SaleFunnelModel>> {

    const params: any = {
      page: page.toString(),
      per_page: perPage.toString(),
      sort_by: sortBy,
      sort_order: sortOrder,
      state: state
    };

    if (search) params.search = search;
    if (all) params.all = '1';
    console.log(search)
    return this.http.get<ApiResponse<SaleFunnelModel>>(
      `${this.baseUrl}/${id}/leads`,
      { params }
    ).pipe(catchError(Handle.render));
  }


}
