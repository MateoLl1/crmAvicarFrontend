// src/app/dashboard/components/side-bar/side-bar.component.ts
import { Component, inject, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NavItem } from '../../interfaces/nav-item.interfaces';
import { AuthService } from '../../../core/services/auth/auth.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatListModule,
    MatTooltipModule,
    TranslateModule
  ],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.css'
})
export class SideBarComponent {
  @Input() items: NavItem[] = [];
  @Input() collapsed = false;

  expandedItem: NavItem | null = null;
  router = inject(Router);
  authService = inject(AuthService);

  toggle(item: NavItem) {
    if (this.collapsed) return;
    this.expandedItem = this.expandedItem === item ? null : item;
  }

  onItemClick(item: NavItem) {
    if (item.action) {
      switch (item.action) {
        case 'logout':
          this.authService.logout();
          this.router.navigate(['/auth/login']);
          break;
      }
    } else if (item.route) {
      this.router.navigate([item.route]);
    }
  }
}
