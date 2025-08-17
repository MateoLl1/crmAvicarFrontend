// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./auth/routes/auth.routes').then(m => m.default),
    canActivate: [guestGuard]
  },

  {
    path: 'home',
    loadChildren: () => import('./workspace/routes/workspace.routes').then(m => m.default),
    canActivate: [authGuard]
  },

  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: '**', redirectTo: 'auth/login' }
];


