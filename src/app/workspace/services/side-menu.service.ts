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

  private loadDefaultMenu(): void {
    const items: NavItem[] = [
      {
        label: 'SIDEMENU.HOME.LABEL',
        icon: 'home',
        children: [
          { label: 'SIDEMENU.HOME.USER_SESSION', icon: 'login', route: '/home/profile' },
          { label: 'SIDEMENU.HOME.CREATE_COMPANY', icon: 'business', route: '/home/inicio/crear-empresa' },
          { label: 'SIDEMENU.HOME.TWO_FACTOR_SECURITY', icon: 'security', route: '/home/inicio/seguridad-2-pasos' },
          { label: 'SIDEMENU.HOME.PERMISSIONS', icon: 'admin_panel_settings', route: '/home/inicio/permisos' },
          { label: 'SIDEMENU.HOME.TABLES', icon: 'table_chart', route: '/home/inicio/tablas' },
          { label: 'SIDEMENU.HOME.EMPLOYEES', icon: 'groups', route: '/home/human_resources/employers' },
          { label: 'SIDEMENU.HOME.SCHEDULES', icon: 'schedule', route: '/home/schedules' },
          { label: 'SIDEMENU.HOME.SECURITY_AUDIT', icon: 'fact_check', route: '/home/inicio/seguridad-auditoria' },
          { label: 'SIDEMENU.HOME.LANGUAGE', icon: 'translate', route: '/home/inicio/idioma' },
          { label: 'SIDEMENU.HOME.INCIDENT_MANAGER', icon: 'bug_report', route: '/home/inicio/gestor-incidencias' },
          { label: 'SIDEMENU.HOME.NOTIFICATIONS_LOG', icon: 'notifications', route: '/home/inicio/registro-notificaciones' },
          { label: 'SIDEMENU.HOME.FILE_DELETION', icon: 'delete', route: '/home/inicio/eliminacion-archivos' },
          { label: 'SIDEMENU.HOME.BACKUP', icon: 'backup', route: '/home/inicio/copia-seguridad' },
          { label: 'SIDEMENU.HOME.BILLING', icon: 'receipt_long', route: '/home/inicio/facturacion' }
        ],
      },

      {
        label: 'SIDEMENU.SALES_FUNNEL.LABEL',
        icon: 'filter_alt',
        children: [
          { label: 'SIDEMENU.SALES_FUNNEL.LEADS', icon: 'person_add', route: '/home/embudo-ventas/leads' },
          { label: 'SIDEMENU.SALES_FUNNEL.SALES_CHAT', icon: 'chat', route: '/home/embudo-ventas/chat' },
          { label: 'SIDEMENU.SALES_FUNNEL.LEADS_REGISTRATION', icon: 'playlist_add', route: '/home/embudo-ventas/registro-leads' },
          { label: 'SIDEMENU.SALES_FUNNEL.FUNNELS_REGISTRATION', icon: 'view_list', route: '/home/salesfunnel' },
        ],
      },

      {
        label: 'SIDEMENU.CUSTOMER_MANAGEMENT.LABEL',
        icon: 'people',
        children: [
          { label: 'SIDEMENU.CUSTOMER_MANAGEMENT.CLIENTS', icon: 'groups', route: 'sales/customers' },
        ],
      },

      {
        label: 'SIDEMENU.COMMERCIAL_SALES.LABEL',
        icon: 'point_of_sale',
        children: [
          { label: 'SIDEMENU.COMMERCIAL_SALES.PRODUCTS_CLASIFICATION', icon: 'inventory_2', route: '/home/inventory/clasification' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.PRODUCTS_GROUP', icon: 'inventory_2', route: '/home/inventory/groups' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.PRODUCTS_SUBGROUP', icon: 'inventory_2', route: '/home/inventory/subgroups' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.PRODUCTS_SERVICES_REGISTRATION', icon: 'inventory_2', route: '/home/inventory/items' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.TYPE_TAXES', icon: 'inventory_2', route: '/home/inventory/typetaxes' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.TAXES', icon: 'inventory_2', route: '/home/inventory/taxes' },
          
          // { label: 'SIDEMENU.COMMERCIAL_SALES.QUOTER_PROFORMA', icon: 'request_quote', route: '/home/comercial/cotizador-proforma' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.INVOICE_PAYMENT', icon: 'paid', route: '/home/sales/pointofsale/post' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.CREDIT_NOTE', icon: 'receipt', route: '/home/sales/noteofsale/post' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.PRICE_LEVELS', icon: 'trending_up', route: '/home/inventory/pricing' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.COMMISSIONS_LEVEL', icon: 'trending_up', route: '/home/comercial/nivel-comisiones' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.INTERNAL_CHAT', icon: 'forum', route: '/home/comercial/chat-interno' },
          { label: 'SIDEMENU.COMMERCIAL_SALES.GROUPS_CREATION', icon: 'groups_2', route: '/home/comercial/grupos' },
        ],
      },{
        // finansas 
        label: 'SIDEMENU.FINANCE.LABEL',
        icon: 'account_balance',
        children: [
          { label: 'SIDEMENU.FINANCE.SALES', icon: 'money_off', route: '/home/sales/facturas' },
          { label: 'SIDEMENU.FINANCE.QUOTES', icon: 'description', route: '/home/sales/proformas' },
          { label: 'SIDEMENU.FINANCE.NOTES', icon: 'note', route: '/home/sales/noteofsale' },
        ]

      },

      {
        label: 'SIDEMENU.PROCESSES.LABEL',
        icon: 'device_hub',
        children: [
          { label: 'SIDEMENU.PROCESSES.PROCESS_CREATION', icon: 'add_circle', route: '/home/procesos/creacion-procesos' },
          { label: 'SIDEMENU.PROCESSES.PROCEDURE_CREATION', icon: 'add_task', route: '/home/procesos/creacion-procedimientos' },
          { label: 'SIDEMENU.PROCESSES.INPUTS', icon: 'login', route: '/home/procesos/entradas' },
          { label: 'SIDEMENU.PROCESSES.OUTPUTS', icon: 'logout', route: '/home/procesos/salidas' },
          { label: 'SIDEMENU.PROCESSES.PROCESS_REGISTRATION', icon: 'list_alt', route: '/home/procesos/registro' },
          { label: 'SIDEMENU.PROCESSES.PROCESS_MAPPING', icon: 'account_tree', route: '/home/procesos/mapeo' },
        ],
      },

      {
        label: 'SIDEMENU.TASKS.LABEL',
        icon: 'task',
        children: [
          { label: 'SIDEMENU.TASKS.TASK', icon: 'check_circle', route: '/home/tareas/tarea' },
          { label: 'SIDEMENU.TASKS.SALES_CALENDAR', icon: 'event', route: '/home/tareas/calendario-ventas' },
          { label: 'SIDEMENU.TASKS.CUSTOMER_SERVICE_CALENDAR', icon: 'event_available', route: '/home/tareas/calendario-servicio-cliente' },
          { label: 'SIDEMENU.TASKS.TASKS_CALENDAR', icon: 'event_note', route: '/home/tareas/calendario' },
          { label: 'SIDEMENU.TASKS.FOLLOW_UP_AGENDA', icon: 'calendar_month', route: '/home/tareas/agenda-seguimiento' },
          { label: 'SIDEMENU.TASKS.CALENDARS_REGISTRATION', icon: 'edit_calendar', route: '/home/tareas/registro-calendarios' },
          { label: 'SIDEMENU.TASKS.TASKS_REGISTRATION', icon: 'playlist_add_check', route: '/home/tareas/registro' },
        ],
      },

      {
        label: 'SIDEMENU.REPORTS_DASHBOARD.LABEL',
        icon: 'insights',
        children: [
          { label: 'SIDEMENU.REPORTS_DASHBOARD.FUNNEL', icon: 'timeline', route: '/home/reportes-dashboard/embudo' },
          { label: 'SIDEMENU.REPORTS_DASHBOARD.PROCESSES', icon: 'donut_small', route: '/home/reportes-dashboard/procesos' },
          { label: 'SIDEMENU.REPORTS_DASHBOARD.TASKS', icon: 'bar_chart', route: '/home/reportes-dashboard/tareas' },
          { label: 'SIDEMENU.REPORTS_DASHBOARD.SALES', icon: 'stacked_line_chart', route: '/home/reportes-dashboard/ventas' },
          { label: 'SIDEMENU.REPORTS_DASHBOARD.KPI', icon: 'speed', route: '/home/reportes-dashboard/kpi' },
        ],
      },

      {
        label: 'SIDEMENU.AUTOMATION.LABEL',
        icon: 'smart_toy',
        children: [
          { label: 'SIDEMENU.AUTOMATION.AUTOMATION_PANEL', icon: 'settings', route: '/home/automatizacion/panel' },
          { label: 'SIDEMENU.AUTOMATION.INTEGRATIONS', icon: 'hub', route: '/home/automatizacion/integraciones' },
          { label: 'SIDEMENU.AUTOMATION.GENERAL_TEMPLATES', icon: 'description', route: '/home/automatizacion/plantillas-generales' },
          { label: 'SIDEMENU.AUTOMATION.MESSAGE_TEMPLATES', icon: 'sms', route: '/home/automatizacion/plantillas-mensajes' },
          { label: 'SIDEMENU.AUTOMATION.AI_AGENT', icon: 'psychology', route: '/home/automatizacion/agente-ia' },
          { label: 'SIDEMENU.AUTOMATION.AI', icon: 'auto_awesome', route: '/home/automatizacion/ia' },
          { label: 'SIDEMENU.AUTOMATION.INTEGRATED_CONFIGURATION', icon: 'tune', route: '/home/automatizacion/configuracion-integrada' },
          { label: 'SIDEMENU.AUTOMATION.WHATSAPP_API', icon: 'chat', route: '/home/automatizacion/whatsapp-api' },
        ],
      },

      {
        label: 'SIDEMENU.DOCUMENTS.LABEL',
        icon: 'description',
        children: [
          { label: 'SIDEMENU.DOCUMENTS.DOCUMENTS_CREATION', icon: 'note_add', route: '/home/documentos/creacion' },
        ],
      },

      {
        label: 'SIDEMENU.LIBRARY.LABEL',
        icon: 'menu_book',
        children: [
          { label: 'SIDEMENU.LIBRARY.DOCUMENTS_REGISTRATION', icon: 'library_books', route: '/home/biblioteca/registro-documentos' },
        ],
      },

      // --- siempre al final, sin listar dentro de un grupo ---
      { label: 'SIDEMENU.LOGOUT', icon: 'logout', action: 'logout' },
    ];

    this.menuItems.next(items);
  }

  setMenu(items: NavItem[]): void {
    this.menuItems.next(items);
  }
}
