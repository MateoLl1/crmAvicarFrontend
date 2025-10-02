import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class PricingService {

  constructor(private http:HttpClient ) { }

  getTiposDeNivel(){
    return [{ id:1, description:'Porcentaje'},{id:2, description:'Porcentaje con fecha'},{id:3, description:'Manual'},{id:4, description:'Qty porcentaje o manual'}]
  }
  getTiposDeDescuento(){
    return [{id:1,description:'Porcentaje'},{id:2,description:'porcentaje con fecha'}]
  }
  getpricelevels() {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/pricelevel');
  }
  createpricelevel(data:any) {
    return this.http.post(environments.apiBaseUrl+'/api/inventory/pricelevel',data);
  }

  deletepricelevel(id:any) {
    return this.http.delete(environments.apiBaseUrl+'/api/inventory/pricelevel/'+id);
  }
  getdiscounts() {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/discount');
  }
  creatediscount(data:any) {
    return this.http.post(environments.apiBaseUrl+'/api/inventory/discount',data);
  }

  deletediscount(id:any) {
    return this.http.delete(environments.apiBaseUrl+'/api/inventory/discount/'+id);
  }

  creatediscountitem(data:any) {
    return this.http.post(environments.apiBaseUrl+'/api/inventory/discountitems',data);
  }
  createpricelevelitem(data:any) {
    return this.http.post(environments.apiBaseUrl+'/api/inventory/itempricelevel',data);
  }
  getpricelevelitems() {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/itempricelevel');
  }
  getdiscountitems( {all = false, page = 1, search = '', filtros =[]} : {all?:boolean, page?:number, search?:string ,filtros?:any[]} = {}) {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/discountitems', {params:{all: all.toString(), page: page.toString(), search , filters: JSON.stringify(filtros)  }});
  }
  getpriceitem(id:any) {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/itempricelevel/'+id);
  }
  getdiscountitem(id:any) {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/discountitems/'+id);
  }
  deleteitempricelevel(id:any) {
    
    return this.http.delete(environments.apiBaseUrl+'/api/inventory/itempricelevel/'+id);
  }
  deletediscountitem(id:any) {
    return this.http.delete(environments.apiBaseUrl+'/api/inventory/discountitems/'+id);
  }
}
