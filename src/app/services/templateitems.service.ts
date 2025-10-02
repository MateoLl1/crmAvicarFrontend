import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class TemplateitemsService {
  constructor(private http: HttpClient) {}

  getall(items:string){
    return this.http.get(environments.apiBaseUrl+'/api/inventory/templeteitems/'+items)
  }
  create(datos:any){

    return this.http.post(
      environments.apiBaseUrl + '/api/inventory/templeteitems',
      datos
    );

  }
}
