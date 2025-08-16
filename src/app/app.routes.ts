// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
  // Área de autenticación (lazy)
  { path: 'auth', loadChildren: () => import('./auth/routes/auth.routes').then(m => m.default) },

  { path: 'home', loadChildren: () => import('./workspace/routes/workspace.routes').then(m => m.default) },

  // Raíz => redirige a /auth (dentro ya redirige a /auth/login)
  { path: '', pathMatch: 'full', redirectTo: 'auth' },

  // Cualquier otra ruta => /auth
  { path: '**', redirectTo: 'auth' }
];
