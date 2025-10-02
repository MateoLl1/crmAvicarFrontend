import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';
import { SubGroupModel } from '../models/sub_group.model';

@Injectable({
  providedIn: 'root'
})
export class SubGroupService {

  constructor( private http :HttpClient  ) { }
  getAll(options?: { search?: string; all?: boolean; page?: number }){
    let params = new HttpParams();
    
        if (options?.search) {
          params = params.set('search', options.search);
        }
    
        if (options?.all) {
          params = params.set('all', 'true');
        }
    
        if (options?.page) {
          params = params.set('page', options.page.toString());
        }
    return this.http.get<SubGroupModel[]>(environments.apiBaseUrl+'/api/inventory/subgroups', { params });
  }
  create(data:SubGroupModel){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/subgroups',data);
  }
  delete(id:string){
    return this.http.delete(
      environments.apiBaseUrl + '/api/inventory/subgroups/' + id
    );
  }
}
