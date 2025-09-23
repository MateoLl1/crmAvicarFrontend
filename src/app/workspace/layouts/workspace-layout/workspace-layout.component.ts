import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';

import { NavItem } from '../../interfaces/nav-item.interfaces';
import { SideBarComponent } from '../../components/side-bar/side-bar.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { LanguageSwitcherComponent } from '../../../shared/components/language-switcher/language-switcher.component';
import { SideMenuService } from '../../services/side-menu.service';

@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    LogoTextComponent,
    SideBarComponent,
    LanguageSwitcherComponent,
    RouterOutlet,
  ],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceLayoutComponent {
  navItems: NavItem[] = [];
  isCollapsed = false;
  leadsBadge = 0;
  chatsUnread = 0;
  whatsappBadge = 0;

  private menuService = inject(SideMenuService);

  constructor() {
    this.menuService.items$.subscribe((items) => (this.navItems = items));
  }

  toggleMenu(): void {
    this.isCollapsed = !this.isCollapsed;
  }
}
