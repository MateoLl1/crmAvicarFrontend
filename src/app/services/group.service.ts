import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class GroupService {

  constructor(private http:HttpClient ) { }

  getAll(){
    return this.http.get<any[]>( environments.apiBaseUrl+'/api/inventory/groups');
  }
  create(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/groups',data);
  }
}
