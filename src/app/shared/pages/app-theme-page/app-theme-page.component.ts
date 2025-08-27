import { Component } from '@angular/core';
import { LanguageSwitcherComponent } from "../../components/language-switcher/language-switcher.component";

// Angular Material
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatCardModule } from '@angular/material/card';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-app-theme-page',
  standalone: true,
  imports: [
    LanguageSwitcherComponent,
    MatButtonModule,
    MatDividerModule,
    MatCardModule,
    TranslateModule
  ],
  templateUrl: './app-theme-page.component.html',
  styleUrls: ['./app-theme-page.component.css']
})
export class AppThemePageComponent {

}
