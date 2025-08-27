import { Component, inject } from '@angular/core';
import { LanguageSwitcherComponent } from "../../components/language-switcher/language-switcher.component";

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { TranslateModule } from '@ngx-translate/core';
import { ToastService } from '../../services/toast.service';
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
  styleUrls: ['./app-theme-page.component.css']
})
export class AppThemePageComponent {
  private toast = inject(ToastService);
  showSnackBar(message: string, horizontal: 'start' | 'center' | 'end' | 'left' | 'right', vertical: 'top' | 'bottom', duration?: number) {
    this.toast.show(message, horizontal, vertical, duration);
  }
}
