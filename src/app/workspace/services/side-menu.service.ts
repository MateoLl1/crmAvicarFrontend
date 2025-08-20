import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { NavItem } from '../interfaces/nav-item.interfaces';

@Injectable({
  providedIn: 'root',
})
export class SideMenuService {
  private menuItems = new BehaviorSubject<NavItem[]>([]);
  items$ = this.menuItems.asObservable();


  constructor() {
    this.loadDefaultMenu();
  }

  private loadDefaultMenu() {
    const items: NavItem[] = [
      { label: 'Inicio', icon: 'home', route: '/home/dashboard' },
      {
        label: 'Procesos y Procedimientos',
        icon: 'device_hub',
        route: '/home/procesos-procedimientos',
      },
      { label: 'CRM', icon: 'people', route: '/home/crm' },
      {
        label: 'Embudo de Ventas',
        icon: 'filter_alt',
        route: '/home/embudo-ventas',
      },
      { label: 'Redes Sociales', icon: 'share', route: '/home/redes-sociales' },
      { label: 'Google y Web', icon: 'public', route: '/home/google-web' },
      { label: 'Biblioteca', icon: 'menu_book', route: '/home/biblioteca' },
      {
        label: 'Documentación',
        icon: 'description',
        route: '/home/documentacion',
      },
      {
        label: 'Configuración',
        icon: 'settings',
        children: [
          { label: 'Perfil', icon: 'person', route: '/home/settings/profile' },
          { label: 'Cerrar sesión', icon: 'logout', action: 'logout' },
        ],
      },
    ];

    this.menuItems.next(items);
  }

  setMenu(items: NavItem[]) {
    this.menuItems.next(items);
  }
}
