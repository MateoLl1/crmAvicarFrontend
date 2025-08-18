export interface NavItem {
  label: string;
  icon: string;
  route?: string;            // ruta a navegar
  action?: 'logout' | 'open-modal' | string; // acción especial
  children?: NavItem[];
}
