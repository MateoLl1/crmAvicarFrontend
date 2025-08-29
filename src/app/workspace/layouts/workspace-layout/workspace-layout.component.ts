import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RouterOutlet } from '@angular/router';

import { NavItem } from '../../interfaces/nav-item.interfaces';
import { SideBarComponent } from "../../components/side-bar/side-bar.component";
import { LogoTextComponent } from "../../../shared/components/logo-text/logo-text.component";
import { LanguageSwitcherComponent } from "../../../shared/components/language-switcher/language-switcher.component";
import { SideMenuService } from '../../services/side-menu.service';

@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [
    MatSidenavModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    LogoTextComponent,
    SideBarComponent,
    LanguageSwitcherComponent,
    RouterOutlet
  ],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceLayoutComponent {
  navItems: NavItem[] = [];
  isSidebarOpened = true;
  isCollapsed = false;

  private menuService = inject(SideMenuService);

  constructor() {
    this.menuService.items$.subscribe(items => this.navItems = items);
  }

   toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
}
