import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class PricingService {

  constructor(private http:HttpClient ) { }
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
  getdiscountitems() {
    return this.http.get(environments.apiBaseUrl+'/api/inventory/discountitems');
  }
}
