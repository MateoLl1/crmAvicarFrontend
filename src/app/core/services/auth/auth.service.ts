import { environments } from './../../../environments/environment.development';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { UserAuthResponse, User, UserRegisterResponse, UserRegisterPayload } from '../../interfaces/user.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environments.apiBaseUrl}/api`;
  private tokenKey = 'auth_token';

  private http = inject(HttpClient);

  login(email: string, password: string): Observable<UserAuthResponse> {
    return this.http
      .post<UserAuthResponse>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res: UserAuthResponse) => {
          if (res.token) {
            localStorage.setItem(this.tokenKey, res.token);
          }
        })
      );
  }

  registerUser(user: UserRegisterPayload): Observable<UserRegisterResponse> {
  return this.http
    .post<UserRegisterResponse>(`${this.apiUrl}/auth/register-company`, user)
    .pipe(
      tap((res) => {
        if (res.token) {
          localStorage.setItem(this.tokenKey, res.token);
        }
      })
    );
}





  isTokenValid(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user`);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}
