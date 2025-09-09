import { inject, Injectable } from '@angular/core';
import { environments } from '../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Role, RoleResponse } from '../../interfaces/role.interfaces';

@Injectable({
  providedIn: 'root'
})
export class RoleService {

  private apiUrl = `${environments.apiBaseUrl}/api/roles`;
  private http = inject(HttpClient)


  getAll(): Observable<Role[]> {
    return this.http.get<RoleResponse>(this.apiUrl).pipe(
      map(r => r?.data ?? [])
    );
  }
}
