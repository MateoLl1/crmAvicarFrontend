// src/app/auth/routes/auth.routes.ts
import { Routes } from '@angular/router';
import { AuthLayoutComponent } from '../layouts/auth-layout/auth-layout.component';
import { LoginPageComponent } from '../pages/login-page/login-page.component';
import { RegisterPageComponent } from '../pages/register-page/register-page.component';

export const authRoutes: Routes = [
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: LoginPageComponent, data: { animation: 'login' } },
      { path: 'register', component: RegisterPageComponent, data: { animation: 'register' } },
      { path: '**', redirectTo: 'login' }
    ]
  }
];


export default authRoutes;
