import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class NoteofsaleService {

  constructor(private http:HttpClient) { }

  getAllNotesofsales(filters?: any) {
    return this.http.get(environments.apiBaseUrl + '/api/sales/notesofsales', { params: filters });
  }
  createNoteofsale(data:any){
    return this.http.post(environments.apiBaseUrl + '/api/sales/notesofsales/pos', data);
  }
}
