import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth/auth.service';
import { catchError, map, of } from 'rxjs';

export const guestGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isTokenValid().pipe(
    map(() => {
      router.navigate(['/home']); // ya autenticado → no dejar entrar al login
      return false;
    }),
    catchError(() => of(true)) // token inválido → puede entrar al login
  );
};
