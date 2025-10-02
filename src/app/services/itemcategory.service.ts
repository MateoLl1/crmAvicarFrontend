import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';


@Injectable({
  providedIn: 'root',
})
export class ItemcategoryService {
  constructor( private https: HttpClient) {}
  getall(){
   return this.https.get(environments.apiBaseUrl+'/api/inventory/category')
  }
}
