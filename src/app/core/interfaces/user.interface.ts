import { Company } from "./company.interfaces";
import { Role } from "./role.interfaces";

export interface UserAuthResponse {
  user: User;
  companies: Company[];
  token: string;
}

export interface User {
  id?: number;
  name?: string;
  email?: string;
  email_verified_at?: string | null;
  remember_token?: string | null;
  created_at?: string;
  updated_at?: string;
  delete_at?: boolean;
  idrol?: number;
  department_id?: number | null;
  address?: string | null;
  language?: string;
  state?: string;
  oauth_provider?: string | null;
  oauth_provider_id?: string | null;
  oauth_token?: string | null;
  oauth_refresh_token?: string | null;
  is_super_admin?: boolean;
  two_factor_enabled?: boolean;
  role?: Role;
  department?: { id: number; name: string } | null;
  tenant?: string,
}

export interface UserWithSchedule extends User {
  schedule_description?: string;
  assignment_id?: number;
  user_id?: number;
  schedule_id?: number;
  tolerance?: number;
  assigned_at?: string;
}

export interface UserRegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  company_name: string;
}

export interface UserRegisterResponse {
  message: string;
  user: User;
  company: Company;
  token: string;
}
