import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class TemplateitemsService {
  constructor(private http: HttpClient) {}

  getall(){
    return this.http.get(environments.apiBaseUrl+'/api/inventory/templeteitems')
  }
  create(datos:any){

    return this.http.post(
      environments.apiBaseUrl + '/api/inventory/templeteitems',
      datos
    );

  }
}
