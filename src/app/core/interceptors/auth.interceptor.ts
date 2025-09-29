import { inject } from '@angular/core';
import {
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth/auth.service';

export const authInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  const authService = inject(AuthService);
  const token = authService.getToken();
  const tenant = authService.getTenant();

  let headers = req.headers;

  if (!headers.has('Accept')) {
    headers = headers.set('Accept', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }
  if (tenant && !headers.has('X-Tenant')) {
    headers = headers.set('X-Tenant', tenant);
  }

  const hasBody = req.method !== 'GET' && req.method !== 'HEAD' && req.body != null;
  const isMultipart = typeof FormData !== 'undefined' && req.body instanceof FormData;
  const isBlob = typeof Blob !== 'undefined' && req.body instanceof Blob;
  if (hasBody && !isMultipart && !isBlob && !headers.has('Content-Type')) {
    headers = headers.set('Content-Type', 'application/json');
  }

  const authReq = req.clone({ headers });
  return next(authReq);
};
