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
      { label: 'SIDEMENU.HOME', icon: 'home', route: '/home/dashboard' },
      {
        label: 'SIDEMENU.PROCESSES',
        icon: 'device_hub',
        route: '/home/procesos-procedimientos',
      },
      { label: 'SIDEMENU.CRM', icon: 'people', route: '/home/crm' },
      {
        label: 'SIDEMENU.SALES_FUNNEL',
        icon: 'filter_alt',
        route: '/home/embudo-ventas',
      },
      { label: 'SIDEMENU.AUTOMATION', icon: 'share', route: '/home/redes-sociales' },
      { label: 'SIDEMENU.TASKS', icon: 'public', route: '/home/google-web' },
      { label: 'SIDEMENU.LIBRARY', icon: 'menu_book', route: '/home/biblioteca' },
      {
        label: 'SIDEMENU.DOCUMENTATION',
        icon: 'description',
        route: '/home/documentacion',
      },
      { label: 'SIDEMENU.REPORTS', icon: 'description' },
      {
        label: 'SIDEMENU.SETTINGS',
        icon: 'settings',
        children: [
          { label: 'SIDEMENU.PROFILE', icon: 'person', route: '/home/settings/profile' },
          { label: 'SIDEMENU.LOGOUT', icon: 'logout', action: 'logout' },
        ],
      },
    ];

    this.menuItems.next(items);
  }

  setMenu(items: NavItem[]) {
    this.menuItems.next(items);
  }
}
