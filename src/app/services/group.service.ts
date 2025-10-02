import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class GroupService {

  constructor(private http:HttpClient ) { }

  getAll(options?: { search?: string; all?: boolean; page?: number }): Observable<any> {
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

    return this.http.get<any>(environments.apiBaseUrl+'/api/inventory/groups', { params });
  }
  create(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/groups',data);
  }
  delete(id:string){
    return this.http.delete(
      environments.apiBaseUrl + '/api/inventory/groups/' + id
    );
  }
}
