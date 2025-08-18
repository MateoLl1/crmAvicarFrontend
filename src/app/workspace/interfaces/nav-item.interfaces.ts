export interface NavItem {
  label: string;
  icon: string;
  route?: string;           // ruta a navegar
  children?: NavItem[];     // submenú
}
