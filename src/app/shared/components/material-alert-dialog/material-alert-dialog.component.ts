import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {MatButtonModule} from '@angular/material/button';

import {
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogTitle,
  MAT_DIALOG_DATA
} from '@angular/material/dialog';
@Component({
  selector: 'material-alert-dialog',
  standalone: true,
  imports: [MatDialogTitle, MatDialogContent, MatDialogActions, MatDialogClose, MatButtonModule],
  templateUrl: './material-alert-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,

})
export class MaterialAlertDialogComponent {
    data = inject(MAT_DIALOG_DATA) as { title: string; content?: string };

}
