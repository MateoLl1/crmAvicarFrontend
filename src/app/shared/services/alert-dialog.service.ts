import { Injectable, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MaterialAlertDialogComponent } from '../components/material-alert-dialog/material-alert-dialog.component';


@Injectable({
  providedIn: 'root'
})
export class AlertDialogService {

  private dialog = inject(MatDialog);

  open(title: string, content?: string) {
    this.dialog.open(MaterialAlertDialogComponent, {
      data: { title, content }
    });
  }



}
