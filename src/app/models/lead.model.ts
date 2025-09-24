
export interface LeadModel {
  id: number;
  social_account_id: number;
  user_id: number;
  name: string;
  email: string;
  phone: string;
  custom_field?: string | null;
  state: string;
  created_at: string;
}
