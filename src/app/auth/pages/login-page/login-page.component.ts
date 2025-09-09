import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';

import { TranslateModule } from '@ngx-translate/core';

import { LoginWelcomeComponent } from '../../components/login-welcome/login-welcome.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { MaterialAlertDialogComponent } from '../../../shared/components/material-alert-dialog/material-alert-dialog.component';

// 👇 Reutilizable
import { LanguageSwitcherComponent } from '../../../shared/components/language-switcher/language-switcher.component';
import { VerificationCodeDialogComponent } from '../../../shared/components/verification-code-dialog/verification-code-dialog.component';
import { UserAuthResponse } from '../../../core/interfaces/user.interface';
import { AuthService } from '../../../core/services/auth/auth.service';
import { ToastService } from '../../../shared/services/toast.service';

export type LoginResponse = UserAuthResponse | TwoFactorRequiredResponse;

export interface TwoFactorRequiredResponse {
  status: '2FA_REQUIRED';
  user_id: number;
  message: string;
}

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    TranslateModule,
    LoginWelcomeComponent,
    LogoTextComponent,
    LanguageSwitcherComponent,
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
})
export class LoginPageComponent {
  private readonly dialog = inject(MatDialog);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private toast = inject(ToastService);

  // UI
  hide = signal(true);
  toggleHide() {
    this.hide.update((v) => !v);
  }

  // Form
  loginForm = new FormGroup({
    email: new FormControl<string>('', [Validators.required, Validators.email]),
    password: new FormControl<string>('', [
      Validators.required,
      Validators.minLength(6),
    ]),
  });

  openDialog(title: string, content?: string) {
    this.dialog.open(MaterialAlertDialogComponent, {
      data: { title, content },
    });
  }

  openVerificationDialog(user_id: number): void {
    const dialogRef = this.dialog.open(VerificationCodeDialogComponent, {
      width: '400px',
      disableClose: true,
    });

    dialogRef.afterClosed().subscribe((code) => {
      if (code) {
        this.authService.verify2FA(user_id, code).subscribe({
          next: () => this.router.navigate(['/home']),
          error: () => {
            this.toast.show('Error','right','bottom')
            this.loginForm.reset();
          },
        });
      }
    });
  }

  // 👉 Type guard para distinguir respuestas
  private isTwoFactorResponse(
    res: LoginResponse
  ): res is TwoFactorRequiredResponse {
    return (res as TwoFactorRequiredResponse).status === '2FA_REQUIRED';
  }

  onSubmit() {
    if (this.loginForm.invalid) return;

    const { email, password } = this.loginForm.value;
    this.authService.login(email!, password!).subscribe({
      next: (res) => {
        if (this.isTwoFactorResponse(res)) {
          // 🚀 Caso 2FA
          this.openVerificationDialog(res.user_id);
        } else {
          // 🚀 Caso login normal
          this.router.navigate(['/home']);
        }
      },
      error: (err) => {
        let title = err?.error?.message?.trim?.() || 'Error de autenticación';
        const content =
          'Las credenciales que ingresaste son incorrectas. Inténtalo de nuevo.';
        this.openDialog(title, content);
        this.loginForm.markAllAsTouched();
        this.loginForm.reset();
      },
    });
  }
}
