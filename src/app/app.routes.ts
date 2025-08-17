// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: 'auth', loadChildren: () => import('./auth/routes/auth.routes').then(m => m.default) },

  {
    path: 'home',
    loadChildren: () => import('./workspace/routes/workspace.routes').then(m => m.default),
    canActivate: [authGuard]
  },

  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: '**', redirectTo: 'auth/login' }
];

