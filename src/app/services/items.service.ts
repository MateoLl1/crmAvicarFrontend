import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ItemsService {

  constructor(private http:HttpClient) { }
  getAll({all = false, page = 1, search = '', filtros =[]} : {all?:boolean, page?:number, search?:string ,filtros?:any[]} = {}){
    return this.http.get<any[]>(environments.apiBaseUrl+'/api/inventory/items',{params:{all: all.toString(), page: page.toString(), search , filters: JSON.stringify(filtros)  }});
  }
  create(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/items',data);
  }
  delete(id:number){
    return this.http.delete(environments.apiBaseUrl+'/api/inventory/items/'+id);
  }
  
  importExel(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/inventory/saveitemsarray',data);

  }
}
