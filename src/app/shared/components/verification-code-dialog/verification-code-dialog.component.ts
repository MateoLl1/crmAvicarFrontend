import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-verification-code-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './verification-code-dialog.component.html',
  styleUrls: ['./verification-code-dialog.component.css'],
})
export class VerificationCodeDialogComponent {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<VerificationCodeDialogComponent>);

  form = this.fb.group({
    code: [
      '',
      [Validators.required, Validators.minLength(6), Validators.maxLength(6)],
    ],
  });

  // 👉 Método que puede invocar el padre cuando el código es inválido
  markInvalidCode(): void {
    this.form.controls.code.setValue('');
    this.form.controls.code.setErrors({ invalid: true });
    this.form.controls.code.markAsTouched();
  }

  submit(): void {
    if (this.form.invalid) return;
    this.dialogRef.close(this.form.value.code); // devolvemos el código
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
