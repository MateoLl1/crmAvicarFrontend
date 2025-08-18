import { Component, inject, signal } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoginWelcomeComponent } from '../../components/login-welcome/login-welcome.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth/auth.service';
import { CommonModule } from '@angular/common';
import { MaterialAlertDialogComponent } from '../../../shared/components/material-alert-dialog/material-alert-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    ReactiveFormsModule,
    LoginWelcomeComponent,
    LogoTextComponent,
    RouterLink,
  ],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css',
})
export class LoginPageComponent {
  hide = signal(true);
  readonly dialog = inject(MatDialog);

  authService = inject(AuthService);
  router = inject(Router);

  // Reactive Form
  loginForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  openDialog(title: string, content?: string) {
    this.dialog.open(MaterialAlertDialogComponent, {
      data: {
        title,
        content,
      },
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;

      this.authService.login(email!, password!).subscribe({
        next: (res) => {
          this.router.navigate(['/home']);
        },
        error: (err) => {
          let title = err.error?.message;
          if (!title || title.trim() === '') {
            title = 'Error de autenticación';
          }

          const content =
            'Las credenciales que ingresaste son incorrectas. Inténtalo de nuevo.';

          this.openDialog(title, content);
          this.loginForm.markAllAsTouched();
          this.loginForm.reset();
        },
      });
    }
  }
}
