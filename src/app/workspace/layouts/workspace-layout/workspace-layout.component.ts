import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {MatSidenavModule} from '@angular/material/sidenav';
import { LogoTextComponent } from "../../../shared/components/logo-text/logo-text.component";
import { MatIconModule } from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';
import { NavItem } from '../../interfaces/nav-item.interfaces';

import { SideBarComponent } from "../../components/side-bar/side-bar.component";
import { RouterOutlet } from '@angular/router';
import { SideMenuService } from '../../services/side-menu.service';
import { LanguageSwitcherComponent } from "../../../shared/components/language-switcher/language-switcher.component";



@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [MatSidenavModule, LogoTextComponent, MatIconModule, MatListModule, SideBarComponent, RouterOutlet, LanguageSwitcherComponent],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceLayoutComponent {

  navItems: NavItem[] = [];
  private menuService = inject(SideMenuService);

  constructor() {
    this.menuService.items$.subscribe(items => this.navItems = items);
  }
}
