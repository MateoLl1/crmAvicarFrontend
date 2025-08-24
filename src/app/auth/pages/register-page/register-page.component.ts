import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

import { LoginWelcomeComponent } from '../../components/login-welcome/login-welcome.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { MaterialAlertDialogComponent } from '../../../shared/components/material-alert-dialog/material-alert-dialog.component';
import { AuthService } from '../../../core/services/auth/auth.service';
import { UserRegisterPayload } from '../../../core/interfaces/user.interface';
import { LanguageSwitcherComponent } from '../../../shared/components/language-switcher/language-switcher.component';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ReactiveFormsModule,
    MatFormFieldModule, MatInputModule, MatIconModule,
    TranslateModule,
    LoginWelcomeComponent, LogoTextComponent,
    LanguageSwitcherComponent,
  ],
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.css',
})
export class RegisterPageComponent {
  hidePassword = true;

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly dialog = inject(MatDialog);

  registerForm: FormGroup = this.fb.group(
    {
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      password_confirmation: ['', [Validators.required]],
      company_name: ['', [Validators.required]],
    },
    { validators: this.passwordMatchValidator }
  );

  // No sobrescribimos otros errores al marcar mismatch
  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirm = form.get('password_confirmation');

    if (!password || !confirm) return null;

    const errors = { ...(confirm.errors || {}) };

    if (password.value !== confirm.value) {
      errors['mismatch'] = true;
      confirm.setErrors(errors);
      return { mismatch: true };
    } else {
      if ('mismatch' in errors) {
        delete errors['mismatch'];
        confirm.setErrors(Object.keys(errors).length ? errors : null);
      }
      return null;
    }
  }

  onSubmit() {
    if (this.registerForm.invalid) return;

    const payload = this.registerForm.value as UserRegisterPayload;
    this.authService.registerUser(payload).subscribe({
      next: () => this.router.navigate(['/home']),
      error: (err) => {
        const title = 'Error en el registro';
        const content =
          err?.error?.message ||
          'No se pudo completar el registro. Verifica los datos ingresados e inténtalo nuevamente.';
        this.openDialog(title, content);
        this.registerForm.markAllAsTouched();
        this.registerForm.reset();
      },
    });
  }

  openDialog(title: string, content?: string) {
    this.dialog.open(MaterialAlertDialogComponent, { data: { title, content } });
  }
}
