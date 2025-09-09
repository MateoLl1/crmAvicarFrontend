import { environments } from './../../../environments/environment.development';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  UserAuthResponse,
  User,
  UserRegisterResponse,
  UserRegisterPayload,
} from '../../interfaces/user.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environments.apiBaseUrl}/api`;
  private tokenKey = 'auth_token';
  private userKey = 'auth_user';

  private http = inject(HttpClient);

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor() {
    const token = localStorage.getItem(this.tokenKey);
    const userRaw = localStorage.getItem(this.userKey);
    if (token && userRaw) {
      try {
        const user = JSON.parse(userRaw) as User;
        this.currentUserSubject.next(user);
      } catch {}
    }
  }

  login(email: string, password: string): Observable<UserAuthResponse> {
    return this.http
      .post<UserAuthResponse>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(
        tap((res) => {
          if (res.token) localStorage.setItem(this.tokenKey, res.token);
          if (res.user) {
            this.currentUserSubject.next(res.user);
            localStorage.setItem(this.userKey, JSON.stringify(res.user));
          }
        })
      );
  }

  verify2FA(user_id: number, code: string): Observable<UserAuthResponse> {
    return this.http
      .post<UserAuthResponse>(`${this.apiUrl}/auth/verify-2fa`, { user_id, code })
      .pipe(
        tap((res) => {
          if (res.token) localStorage.setItem(this.tokenKey, res.token);
          if (res.user) {
            this.currentUserSubject.next(res.user);
            localStorage.setItem(this.userKey, JSON.stringify(res.user));
          }
        })
      );
  }

  registerUser(user: UserRegisterPayload): Observable<UserRegisterResponse> {
    return this.http
      .post<UserRegisterResponse>(`${this.apiUrl}/auth/register-company`, user)
      .pipe(
        tap((res) => {
          if (res.token) localStorage.setItem(this.tokenKey, res.token);
          if (res.user) {
            this.currentUserSubject.next(res.user);
            localStorage.setItem(this.userKey, JSON.stringify(res.user));
          }
        })
      );
  }

  loadCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user`).pipe(
      tap((user) => {
        this.currentUserSubject.next(user);
        localStorage.setItem(this.userKey, JSON.stringify(user));
      })
    );
  }

  getCurrentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  toggleTwoFactor(enabled: boolean): Observable<any> {
    return this.http
      .patch(`${this.apiUrl}/auth/user/two-factor`, { enabled })
      .pipe(
        tap(() => {
          const current = this.currentUserSubject.value;
          if (current) {
            const updated: User = { ...current, two_factor_enabled: enabled };
            this.currentUserSubject.next(updated);
            localStorage.setItem(this.userKey, JSON.stringify(updated));
          }
        })
      );
  }

  isTokenValid(): Observable<any> {
    return this.http.get(`${this.apiUrl}/user`);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
}
