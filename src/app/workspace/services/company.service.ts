import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Company } from '../../core/interfaces/company.interfaces';
import { environments } from '../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class CompanyService {
  private apiUrl = `${environments.apiBaseUrl}/api/company`;

  constructor(private http: HttpClient) {}

  getCompany(): Observable<Company> {
    return this.http.get<Company>(this.apiUrl);
  }

  updateCompany(id: number, payload: Partial<Company>): Observable<Company> {
    return this.http.put<Company>(`${this.apiUrl}/${id}`, payload);
  }
}
