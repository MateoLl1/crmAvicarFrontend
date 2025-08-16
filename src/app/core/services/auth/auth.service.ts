import { environments } from './../../../environments/environment.development';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { UserResponse } from '../../interfaces/user.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = `${environments.apiBaseUrl}/api/auth`;
  private tokenKey = 'auth_token';

  private http = inject(HttpClient);

  login(email: string, password: string): Observable<UserResponse> {
    return this.http.post<UserResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap((res: UserResponse) => {
        if (res.token) {
          localStorage.setItem(this.tokenKey, res.token);
        }
      })
    );
  }

  /**
   * Cierra sesión y elimina el token
   */
  logout(): void {
    localStorage.removeItem(this.tokenKey);
  }

  /**
   * Verifica si existe un token
   */
  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  /**
   * Obtiene el token actual
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}
