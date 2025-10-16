import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class CustomersService {

  constructor( private http:HttpClient) { }

  delete(id:number){
    return this.http.delete(environments.apiBaseUrl+'/api/sales/customers/'+id);
  }
  getcustomers({all = false, page = 1, search = '', filtros = {}} : {all?:boolean, page?:number, search?:string ,filtros?:{}} = {}){
    return this.http.get(environments.apiBaseUrl+'/api/sales/customers', {
      params: {
        all: all ? '1' : '0',
        page: page.toString(),
        search: search,
        ...filtros
      }
    });
  }
  createcustomer(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/sales/customers',data);
  }
  getCountries(){
    return this.http.get(environments.apiBaseUrl+'/api/sales/countries');
  }
  getStates(countryId:number){
    return this.http.get(environments.apiBaseUrl+'/api/sales/states/'+countryId);
  }
  getCities(stateId:number){
    return this.http.get(environments.apiBaseUrl+'/api/sales/cities/'+stateId);
  }
  importarExel(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/sales/customers/import',data);
  }
}
