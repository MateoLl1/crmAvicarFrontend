import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, Observable } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import { OpportunityModel } from '../models/opportunity.model';
import { Handle } from '../exceptions/handler';
import {environments} from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class OpportunityService {

  private readonly baseUrl = `${environments.apiBaseUrl}/api/opportunities`;

  constructor(private http: HttpClient) {}

  getAll(
    page: number = 1,
    perPage: number = 10,
    sortBy: string = 'id',
    sortOrder: string = 'asc',
    search: string = '',
    state: string = '1'
  ): Observable<ApiResponse<OpportunityModel[]>> {
    let params = `?page=${page}&per_page=${perPage}&sort_by=${sortBy}&sort_order=${sortOrder}&state=${state}`;
    if (search) {
      params += `&search=${search}`;
    }
    return this.http.get<ApiResponse<OpportunityModel[]>>(`${this.baseUrl}${params}`)
      .pipe(catchError(Handle.render));
  }

  show(id: number): Observable<OpportunityModel> {
    return this.http
      .get<ApiResponse<OpportunityModel>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  store(opportunity: OpportunityModel): Observable<OpportunityModel> {
    return this.http
      .post<ApiResponse<OpportunityModel>>(this.baseUrl, opportunity)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  update(id: number, opportunity: { funnel_stage_id: number }): Observable<OpportunityModel> {
    return this.http
      .put<ApiResponse<OpportunityModel>>(`${this.baseUrl}/${id}`, opportunity)
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  delete(id: number): Observable<void> {
    return this.http
      .delete<ApiResponse<null>>(`${this.baseUrl}/${id}`)
      .pipe(
        map(() => void 0),
        catchError(Handle.render)
      );
  }

  changeState(id: number): Observable<void> {
    return this.http
      .patch<ApiResponse<null>>(`${this.baseUrl}/${id}/state`, {})
      .pipe(
        map(() => void 0),
        catchError(Handle.render)
      );
  }

  updateOrder(items: number[]) {
    const validItems = items.filter((id): id is number => !!id);
    return this.http.post<any>(`${this.baseUrl}/update-order`, { items: validItems })
      .pipe(catchError(Handle.render));
  }

  updateStage(opportunityId: number, newStageId: number): Observable<OpportunityModel> {
    return this.http
      .patch<ApiResponse<OpportunityModel>>(`${this.baseUrl}/${opportunityId}/update-stage`, { funnel_stage_id: newStageId })
      .pipe(
        map(response => response.data),
        catchError(Handle.render)
      );
  }

  updatePrice(id: number, opportunity: any): Observable<OpportunityModel> {
    return this.http
      .patch<ApiResponse<OpportunityModel>>(`${this.baseUrl}/${id}/price`, opportunity)
      .pipe(
        map(response => response.data),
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
