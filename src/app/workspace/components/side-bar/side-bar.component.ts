import { Component, inject, Input, ViewEncapsulation, HostListener } from '@angular/core';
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

  /** expandido inline (modo expandido) */
  expandedItem: NavItem | null = null;

  /** flyout (modo colapsado) */
  flyoutItem: NavItem | null = null;
  flyoutTop = 0;   // coordenada Y (px) en viewport
  flyoutLeft = 0;  // coordenada X (px) en viewport

  router = inject(Router);
  authService = inject(AuthService);

  /** Click en un item con hijos */
  handleParentClick(item: NavItem, ev: MouseEvent) {
    if (!this.collapsed) {
      this.expandedItem = this.expandedItem === item ? null : item;
      return;
    }
    // Modo colapsado: abre/cierra flyout y calcula posición (pos: fixed)
    const target = ev.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    this.flyoutItem = this.flyoutItem === item ? null : item;
    // 8px de separación del rail; usamos el borde derecho del botón
    this.flyoutTop = rect.top;
    this.flyoutLeft = rect.right + 8;
  }

  /** Cerrar el flyout al hacer click fuera (solo cuando está colapsado) */
  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    if (!this.collapsed || !this.flyoutItem) return;
    const el = e.target as HTMLElement;
    // Si el click no fue en el botón padre ni dentro del propio flyout -> cerrar
    if (!el.closest('.submenu-wrap') && !el.closest('.submenu-flyout')) {
      this.flyoutItem = null;
    }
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
    // cerrar flyout tras navegar/accionar
    this.flyoutItem = null;
  }
}
