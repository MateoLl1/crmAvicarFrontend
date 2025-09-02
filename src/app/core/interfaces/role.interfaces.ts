export interface Role {
  id?: number;
  description: string;
  access: string[]; // permisos como ["read", "update"]
  state?: string;
  delete_at?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface RoleResponse {
  current_page: number;
  data: Role[];
  total: number;
}
