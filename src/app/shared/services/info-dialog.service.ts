import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MaterialInfoDialogComponent } from '../components/material-info-dialog/material-info-dialog.component';

@Injectable({ providedIn: 'root' })
export class InfoDialogService {
  private dialog = inject(MatDialog);

  open(data: {
    title: string;
    subtitle: string;
    text: string;
    cancelText?: string;
    confirmText?: string;
  }) {
    return this.dialog.open(MaterialInfoDialogComponent, { data });
  }
}
