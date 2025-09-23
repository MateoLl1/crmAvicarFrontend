import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { NavItem } from '../../interfaces/nav-item.interfaces';
import { SideBarComponent } from '../../components/side-bar/side-bar.component';
import { LogoTextComponent } from '../../../shared/components/logo-text/logo-text.component';
import { LanguageSwitcherComponent } from '../../../shared/components/language-switcher/language-switcher.component';
import { SideMenuService } from '../../services/side-menu.service';
import { SidebarStateService } from '../../services/sidebar-state.service';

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
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceLayoutComponent {
  navItems: NavItem[] = [];
  leadsBadge = 0;
  chatsUnread = 0;
  whatsappBadge = 0;

  private readonly menuService = inject(SideMenuService);
  /** Servicio de estado de sidebar disponible también en la plantilla */
  readonly sidebar = inject(SidebarStateService);

  constructor() {
    this.menuService.items$.subscribe((items) => (this.navItems = items));
  }

  /** Mismo comportamiento del botón de menú */
  toggleMenu(): void {
    this.sidebar.toggle();
  }
}
