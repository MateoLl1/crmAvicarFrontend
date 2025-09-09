import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RecoveryPasswordService } from '../../../core/services/auth/recovery-password.service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-recovery-password-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  RouterLink
  ],
  templateUrl: './recovery-password-page.component.html',
  styleUrl: './recovery-password-page.component.css',
})
export class RecoveryPasswordPageComponent {
  private recoveryPasswordService = inject(RecoveryPasswordService);
  private fb = inject(FormBuilder);

  step = signal(1);
  email = signal<string>('');
  code = signal<string>('');

  // Formularios
  emailForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  codeForm = this.fb.group({
    code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  resetForm = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(6)]],
    password_confirmation: ['', [Validators.required]],
  });

  // Enviar email
  sendEmail() {
    if (this.emailForm.invalid) return;
    const emailValue = this.emailForm.value.email!;
    this.recoveryPasswordService.forgotPassword(emailValue).subscribe({
      next: () => {
        this.email.set(emailValue);
        this.step.set(2);
      },
      error: (err) => console.error('Error enviando email', err),
    });
  }

  // Verificar código
  verifyCode() {
    if (this.codeForm.invalid) return;
    const codeValue = this.codeForm.value.code!;
    this.recoveryPasswordService.verifyCode(this.email(), codeValue).subscribe({
      next: () => {
        this.code.set(codeValue);
        this.step.set(3);
      },
      error: (err) => {
        console.error('Código inválido', err);
        this.codeForm.controls['code'].setValue('');
        this.codeForm.controls['code'].setErrors({ invalid: true });
        this.codeForm.controls['code'].markAsTouched();
      },
    });
  }

  // Resetear contraseña
  resetPassword() {
    if (this.resetForm.invalid) return;
    const { password, password_confirmation } = this.resetForm.value;
    this.recoveryPasswordService
      .resetPassword(this.email(), this.code(), password!, password_confirmation!)
      .subscribe({
        next: () => {
          this.step.set(4); // ✅ Proceso finalizado
        },
        error: (err) => console.error('Error reseteando contraseña', err),
      });
  }
}
