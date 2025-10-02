import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root',
})
export class TaxService {
  constructor(private http: HttpClient) {}

  getAll({all = false, page = 1, search = ''} : {all?:boolean, page?:number, search?:string} = {}){
 return this.http.get(environments.apiBaseUrl + '/api/inventory/taxes', {
   params: { all, page, search },
 });}

 create(data:any){
  return this.http.post(environments.apiBaseUrl + '/api/inventory/taxes', data);
 }
  
}
