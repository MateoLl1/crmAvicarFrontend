import { environments } from '../../../../environments/environment';
import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import {
  UserAuthResponse,
  User,
  UserRegisterResponse,
  UserRegisterPayload,
} from '../../interfaces/user.interface';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environments.apiBaseUrl}/api`;
  private tokenKey = 'auth_token';
  private userKey = 'auth_user';
  private tenantKey = 'tenant_schema';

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
        const t = this.pickTenantFromUser(user);
        if (t) localStorage.setItem(this.tenantKey, t);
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
          const t = this.pickTenantFromAuthResponse(res);
          if (t) localStorage.setItem(this.tenantKey, t);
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
          const t = this.pickTenantFromAuthResponse(res);
          if (t) localStorage.setItem(this.tenantKey, t);
        })
      );
  }

  registerUser(user: UserRegisterPayload): Observable<UserRegisterResponse> {
    return this.http
      .post<UserRegisterResponse>(`${this.apiUrl}/auth/register-company`, user)
      .pipe(
        tap((res) => {
          if ((res as any).token) localStorage.setItem(this.tokenKey, (res as any).token);
          if (res.user) {
            this.currentUserSubject.next(res.user);
            localStorage.setItem(this.userKey, JSON.stringify(res.user));
          }
          const t = this.pickTenantFromUser(res.user);
          if (t) localStorage.setItem(this.tenantKey, t);
        })
      );
  }

  loadCurrentUser(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/user`).pipe(
      tap((user) => {
        this.currentUserSubject.next(user);
        localStorage.setItem(this.userKey, JSON.stringify(user));
        const t = this.pickTenantFromUser(user);
        if (t) localStorage.setItem(this.tenantKey, t);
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
    localStorage.removeItem(this.tenantKey);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }
  getUserInfo(){
    return JSON.parse(localStorage.getItem(this.userKey) || '{}');
  }

  getTenant(): string | null {
    const u = this.currentUserSubject.value;
    const fromUser = this.pickTenantFromUser(u);
    if (fromUser) return fromUser;
    return localStorage.getItem(this.tenantKey);
  }

  setTenant(tenant: string | null): void {
    if (tenant) localStorage.setItem(this.tenantKey, tenant);
    else localStorage.removeItem(this.tenantKey);

    const u = this.currentUserSubject.value;
    if (u) {
      const updated: User = { ...u, tenant: tenant ?? undefined };
      this.currentUserSubject.next(updated);
      localStorage.setItem(this.userKey, JSON.stringify(updated));
    }
  }

  private pickTenantFromUser(user: User | null): string | null {
    if (!user) return null;
    if (user.tenant) return user.tenant;
    const anyUser = user as any;
    if (Array.isArray(anyUser.companies) && anyUser.companies.length === 1) {
      const c = anyUser.companies[0];
      return c?.dbname ?? c?.pivot?.dbname ?? null;
    }
    return null;
  }

  private pickTenantFromAuthResponse(res: UserAuthResponse): string | null {
    const fromUser = this.pickTenantFromUser(res.user);
    if (fromUser) return fromUser;
    if (Array.isArray(res.companies) && res.companies.length === 1) {
      const c = res.companies[0] as any;
      return c?.dbname ?? c?.pivot?.dbname ?? null;
    }
    return null;
  }
}
