import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ClasificationService {

  constructor( private http:HttpClient) { }
  getAll(){
    return this.http.get<any[]>(environments.apiBaseUrl+'/api/inventory/clasifications');
  }
  create(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/clasifications',data);
  }
  delete(id:string){
    return this.http.delete<any[]>(environments.apiBaseUrl+'/api/inventory/clasifications/'+id);

  }
}
