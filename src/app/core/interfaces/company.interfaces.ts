export interface Company {
  id?: number;
  identification?: string | null;
  logo?: string | null;
  name?: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  urlbase?: string | null;
  state?: string;
  created_at?: string;
  updated_at?: string;
  delete_at?: boolean;
}
