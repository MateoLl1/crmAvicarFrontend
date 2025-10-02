import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class EmployerService {

  constructor(private http:HttpClient) { }

  getEmployers( all:boolean ,page:number = 1, schearch:string='') {
    return this.http.get<any[]>(environments.apiBaseUrl+'/api/human_resources/employeds',{params:{all:all,page:page.toString(),search:schearch}})
  }
  createemployer(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/human_resources/employeds',data)
  }
  getLeveleducations(){
    return this.http.get<any[]>(environments.apiBaseUrl+'/api/human_resources/leveleducations')
  }
  getProfessions(){
    return this.http.get<any[]>(environments.apiBaseUrl+'/api/human_resources/professions')
  }
  deleteemployer(id:number){
    return this.http.delete(environments.apiBaseUrl+'/api/human_resources/employeds/'+id)
  }
  importarExel(data:any){
    return this.http.post(environments.apiBaseUrl+'/api/human_resources/employeds/import',data)
  }
}
