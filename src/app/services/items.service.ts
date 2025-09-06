import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ItemsService {

  constructor(private http:HttpClient) { }
  getAll(){
    return this.http.get<any[]>('api/inventory/items');
  }
  create(data:any){
    return this.http.post('api/inventory/items',data);
  }
}
