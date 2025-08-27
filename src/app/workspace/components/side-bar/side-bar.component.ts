import { Component, inject, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { NavItem } from '../../interfaces/nav-item.interfaces';
import { AuthService } from '../../../core/services/auth/auth.service';
import { TranslateModule } from '@ngx-translate/core';


@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, MatListModule, TranslateModule],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.css'
})
export class SideBarComponent {

  @Input() items: NavItem[] = [];
  expandedItem: NavItem | null = null;
  router = inject(Router);
  authService = inject(AuthService);
  toggle(item: NavItem) {
    this.expandedItem = this.expandedItem === item ? null : item;
  }


  onItemClick(item: NavItem) {
  if (item.action) {
    // Caso: acción especial
    switch (item.action) {
      case 'logout':
        this.authService.logout();
        this.router.navigate(['/auth/login']);
        break;


      // Puedes agregar más acciones aquí
    }
  } else if (item.route) {
    // Caso: navegación normal
    this.router.navigate([item.route]);
  }
}



}
