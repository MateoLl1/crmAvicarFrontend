import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-material-info-dialog',
  standalone: true,
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './material-info-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class MaterialInfoDialogComponent {
  dialogRef = inject(MatDialogRef<MaterialInfoDialogComponent>);
  data = inject(MAT_DIALOG_DATA) as {
    title: string;
    subtitle: string;
    text: string;
    cancelText?: string;
    confirmText?: string;
  };
}
