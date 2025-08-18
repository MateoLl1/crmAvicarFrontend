import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NavItem } from './interfaces/nav-item.interfaces';

@Injectable({
  providedIn: 'root'
})
export class SideMenuService {

  private menuItems = new BehaviorSubject<NavItem[]>([]);
  items$ = this.menuItems.asObservable();

  constructor() {
    this.loadDefaultMenu();
  }

  private loadDefaultMenu() {
    const items: NavItem[] = [
      { label: 'Inicio', icon: 'home', route: '/home' },
      { label: 'Procesos y Procedimientos', icon: 'device_hub', route: '/process' },
      { label: 'CRM', icon: 'people', route: '/crm' },
      { label: 'Embudo de Ventas', icon: 'filter_alt', route: '/sales-funnel' },
      { label: 'Redes Sociales', icon: 'share', route: '/social' },
      { label: 'Google y Web', icon: 'public', route: '/google' },
      { label: 'Google y Web', icon: 'public', route: '/google' },
      { label: 'Google y Web', icon: 'public', route: '/google' },
      { label: 'Google y Web', icon: 'public', route: '/google' },
      { label: 'Biblioteca', icon: 'menu_book', route: '/library' },
      { label: 'Biblioteca', icon: 'menu_book', route: '/library' },
      { label: 'Biblioteca', icon: 'menu_book', route: '/library' },
      { label: 'Biblioteca', icon: 'menu_book', route: '/library' },
      { label: 'Biblioteca', icon: 'menu_book', route: '/library' },
      { label: 'Documentación', icon: 'description', route: '/docs' },
      {
        label: 'Configuración',
        icon: 'settings',
        children: [
          { label: 'Perfil', icon: 'person', route: '/settings/profile' },
          { label: 'Cerrar sesión', icon: 'logout', route: '/auth/logout' }
        ]
      }
    ];

    this.menuItems.next(items);
  }

  setMenu(items: NavItem[]) {
    this.menuItems.next(items);
  }
}
