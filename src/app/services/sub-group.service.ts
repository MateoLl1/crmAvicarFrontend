import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../environments/environment.development';
import { SubGroupModel } from '../models/sub_group.model';

@Injectable({
  providedIn: 'root'
})
export class SubGroupService {

  constructor( private http :HttpClient  ) { }
  getAll(){
    return this.http.get<SubGroupModel[]>(environments.apiBaseUrl+'/api/inventory/subgroups');
  }
  create(data:SubGroupModel){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/subgroups',data);
  }
}
