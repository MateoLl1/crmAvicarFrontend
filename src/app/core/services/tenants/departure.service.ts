import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environments } from '../../../environments/environment.development';
import { Departure, DepartureInterfaces } from '../../interfaces/departure.interfaces';

@Injectable({
  providedIn: 'root'
})
export class DeparturesService {
  private apiUrl = `${environments.apiBaseUrl}/api/departures`;
  constructor(private http: HttpClient) {}
  getAll(): Observable<Departure[]> {
    return this.http.get<DepartureInterfaces>(this.apiUrl).pipe(
      map(r => r?.data ?? [])
    );
  }
}
