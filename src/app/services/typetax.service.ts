import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class TypetaxService {

  constructor(private hhtp:HttpClient) { 
   
  }
   getall(){
     return this.hhtp.get(environments.apiBaseUrl+'/api/inventory/typetaxe')
    }
    create(data:any){
     return this.hhtp.post(environments.apiBaseUrl+'/api/inventory/typetaxe',data)
    }
   
    delete(id:any){
      return  this.hhtp.delete(environments.apiBaseUrl+'/api/inventory/typetaxe/'+id)
    }
}
