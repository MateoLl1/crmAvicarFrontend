import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class PointofsaleService {
  constructor(private http: HttpClient) { }
   createSale(data: any) {
    return  this.http.post(environments.apiBaseUrl+ '/api/sales/pointofsale/pos', data);
  }
  createProforma(data: any) {
    return  this.http.post(environments.apiBaseUrl+ '/api/sales/pointofsale/proforma', data);
  }
 getSales() {
     return  this.http.get(environments.apiBaseUrl + '/api/sales/pointofsale/pos');
  }
  getProformas() {
    return  this.http.get(environments.apiBaseUrl + '/api/sales/pointofsale/proformas');
 }
  getTypePayments() {
    return  this.http.get(environments.apiBaseUrl + '/api/sales/typepayments');
 }
 getFinancialPlatforms() {
  return  this.http.get(environments.apiBaseUrl + '/api/sales/finacialplataforms');
}
   createpayments(data:any){
 return  this.http.post(environments.apiBaseUrl + '/api/sales/pointofsale/payment', data);
}
getProforma(id:any) {
  return  this.http.get(environments.apiBaseUrl + '/api/sales/pointofsale/proformas/'+id);
}
getSale(id:any) {
  
  return  this.http.get(environments.apiBaseUrl + '/api/sales/pointofsale/pos/'+id);}
}
