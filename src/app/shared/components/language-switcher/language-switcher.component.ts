import { Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatIconModule } from '@angular/material/icon';
import { TranslateService } from '@ngx-translate/core';

type Lang = 'es' | 'en' | 'pt';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [MatButtonModule, MatMenuModule, MatIconModule],
  templateUrl: './language-switcher.component.html',
  styleUrl: './language-switcher.component.css',
})
export class LanguageSwitcherComponent {
  private readonly translate = inject(TranslateService);

  active = signal<Lang>(
    (this.translate.currentLang as Lang) ||
      (localStorage.getItem('lang') as Lang) ||
      'es'
  );

  label() { return this.active().toUpperCase(); }

  switch(code: Lang) {
    if (this.active() === code) return;
    this.active.set(code);
    localStorage.setItem('lang', code);
    this.translate.use(code);
  }
}
