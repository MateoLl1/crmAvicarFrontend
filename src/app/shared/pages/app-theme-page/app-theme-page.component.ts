import { Component, inject } from '@angular/core';
import { LanguageSwitcherComponent } from '../../components/language-switcher/language-switcher.component';

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { TranslateModule } from '@ngx-translate/core';
import { ToastService } from '../../services/toast.service';
import { MaterialAlertDialogComponent } from '../../components/material-alert-dialog/material-alert-dialog.component';
import { MatDialog } from '@angular/material/dialog';
import { AlertDialogService } from '../../services/alert-dialog.service';
import { InfoDialogService } from '../../services/info-dialog.service';

@Component({
  selector: 'app-app-theme-page',
  standalone: true,
  imports: [
    LanguageSwitcherComponent,
    MatButtonModule,
    MatDividerModule,
    MatCardModule,
    TranslateModule,
  ],
  templateUrl: './app-theme-page.component.html',
  styleUrls: ['./app-theme-page.component.css'],
})
export class AppThemePageComponent {
  private toast = inject(ToastService);
  private alertDialog = inject(AlertDialogService);
  private infoDialog = inject(InfoDialogService);

  showSnackBar(
    message: string,
    horizontal: 'start' | 'center' | 'end' | 'left' | 'right',
    vertical: 'top' | 'bottom',
    duration?: number
  ) {
    this.toast.show(message, horizontal, vertical, duration);
  }

  showAlertDialog() {
    this.alertDialog.open('Titulo de la alerta', 'Descripcion de la alerta');
  }

  showInfoDialog() {
    this.infoDialog
      .open({
        title: 'Install Angular',
        subtitle: 'Develop across all platforms',
        text: 'Learn one way to build applications with Angular and reuse your code across all platforms.',
        cancelText: 'Cancel',
        confirmText: 'Install',
      })
      .afterClosed()
      .subscribe((result) => {
        console.log('Dialog result:', result);
      });
  }
}
