export interface User {
  id: number;
  idrol?: number | null;
  department_id?: number | null;
  employed_id?: number | null;
  global_user_id?: number | null;

  name?: string;
  address?: string | null;
  email?: string;
  language?: string;
  state?: string;
}
