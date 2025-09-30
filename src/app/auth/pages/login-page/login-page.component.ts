import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { TranslateModule } from '@ngx-translate/core';

import { LoginWelcomeComponent } from '../../components/login-welcome/login-welcome.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { MaterialAlertDialogComponent } from '../../../shared/components/material-alert-dialog/material-alert-dialog.component';
import { AuthService } from '../../../core/services/auth/auth.service';
import { MatDialog } from '@angular/material/dialog';

// 👇 Reutilizable
import { LanguageSwitcherComponent } from '../../../shared/components/language-switcher/language-switcher.component';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule,
    TranslateModule,
    LoginWelcomeComponent, LogoTextComponent,
    LanguageSwitcherComponent, // 👈 aquí
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
})
export class LoginPageComponent {
  // DI sin constructor
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // UI
  hide = signal(true);
  toggleHide() { this.hide.update(v => !v); }

  // Form
  loginForm = new FormGroup({
    email: new FormControl<string>('', [Validators.required, Validators.email]),
    password: new FormControl<string>('', [Validators.required, Validators.minLength(6)]),
  });

  openDialog(title: string, content?: string) {
    this.dialog.open(MaterialAlertDialogComponent, { data: { title, content } });
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    const { email, password } = this.loginForm.value;
    this.authService.login(email!, password!).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err) => {
        let title = err?.error?.message?.trim?.() || 'Error de autenticación';
        const content = 'Las credenciales que ingresaste son incorrectas. Inténtalo de nuevo.';
        this.openDialog(title, content);
        this.loginForm.markAllAsTouched();
        this.loginForm.reset();
      },
    });
  }
}
