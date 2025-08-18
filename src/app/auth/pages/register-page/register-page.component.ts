import { Component, inject } from '@angular/core';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { LoginWelcomeComponent } from '../../components/login-welcome/login-welcome.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth/auth.service';
import { UserRegisterPayload } from '../../../core/interfaces/user.interface';
import { MaterialAlertDialogComponent } from '../../../shared/components/material-alert-dialog/material-alert-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-register-page',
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
  templateUrl: './register-page.component.html',
  styleUrl: './register-page.component.css',
})
export class RegisterPageComponent {
  hidePassword = true;
  router = inject(Router);
  authService = inject(AuthService);
  private fb = inject(FormBuilder);
  readonly dialog = inject(MatDialog);

  registerForm: FormGroup = this.fb.group(
    {
      name: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email],
      ],
      password: ['', [Validators.required, Validators.minLength(6)]],
      password_confirmation: ['', [Validators.required]],
      company_name: ['', [Validators.required]],
    },
    { validators: this.passwordMatchValidator }
  );

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirm = form.get('password_confirmation');

    if (password && confirm) {
      if (password.value !== confirm.value) {
        confirm.setErrors({ mismatch: true });
        return { mismatch: true };
      } else {
        if (confirm.hasError('mismatch')) {
          confirm.setErrors(null);
        }
      }
    }
    return null;
  }


  onSubmit() {
    if (this.registerForm.valid) {
      const payload = this.registerForm.value as UserRegisterPayload;
      this.authService.registerUser(payload).subscribe({
        next: (res) => {
          console.log(res);
          this.router.navigate(['/home']);
        },
        error: (err) => {
          console.error(err);

          this.registerForm.markAllAsTouched();
          this.registerForm.reset();

          const title = 'Error en el registro';

          const content = err.error?.message
            ? err.error.message
            : 'No se pudo completar el registro. Verifica los datos ingresados e inténtalo nuevamente.';

          this.openDialog(title, content);
        },
      });
    }
  }

  openDialog(title: string, content?: string) {
    this.dialog.open(MaterialAlertDialogComponent, {
      data: {
        title,
        content,
      },
    });
  }
}
