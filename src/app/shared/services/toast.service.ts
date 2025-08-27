import { Injectable, inject } from '@angular/core';
import { MatSnackBar, MatSnackBarHorizontalPosition, MatSnackBarVerticalPosition } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private snackBar = inject(MatSnackBar);

  show(
    message: string,
    horizontal: MatSnackBarHorizontalPosition,
    vertical: MatSnackBarVerticalPosition,
    duration: number = 3000
  ) {
    this.snackBar.open(message, 'Cerrar', {
      duration,
      horizontalPosition: horizontal,
      verticalPosition: vertical
    });
  }
}
