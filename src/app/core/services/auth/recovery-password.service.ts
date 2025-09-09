import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { environments } from '../../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RecoveryPasswordService {
  private apiUrl = `${environments.apiBaseUrl}/api`;
  private http = inject(HttpClient);

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/auth/password/forgot`,
      { email }
    );
  }

  verifyCode(email: string, code: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/auth/password/verify`,
      { email, code }
    );
  }

  resetPassword(
    email: string,
    code: string,
    password: string,
    password_confirmation: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.apiUrl}/auth/password/reset`,
      { email, code, password, password_confirmation }
    );
  }
}
