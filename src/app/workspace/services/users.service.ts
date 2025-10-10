import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../../core/interfaces/user.interface';
import { environments } from '../../../environments/environment';

export interface UserCreatePayload {
  name: string;
  email: string;
  password: string;
  idrol: number;
  department_id: number | null;
}

export interface UserUpdatePayload {
  name: string;
  email: string;
  idrol: number;
  department_id: number | null;
  password?: string;
}

export interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  per_page: number;
  to: number;
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class UsersService {
  private apiUrl = `${environments.apiBaseUrl}/api/users`;

  constructor(private http: HttpClient) {}

  getUsers(page: number = 1, perPage: number = 10): Observable<PaginatedResponse<User>> {
    return this.http.get<PaginatedResponse<User>>(`${this.apiUrl}?page=${page}&per_page=${perPage}`);
  }

  getUser(id: number): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/${id}`);
  }

  createUser(data: UserCreatePayload): Observable<User> {
    return this.http.post<User>(this.apiUrl, data);
  }

  updateUser(id: number, data: UserUpdatePayload): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${id}`, data);
  }

  deleteUser(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
  }

  private apiUrlSchedule = `${environments.apiBaseUrl}/api`;
  getUsersWithSchedules(page: number = 1, perPage: number = 10): Observable<PaginatedResponse<User>> {
    return this.http.get<PaginatedResponse<User>>(`${this.apiUrlSchedule}/with-schedules?page=${page}&per_page=${perPage}`);
  }
}
