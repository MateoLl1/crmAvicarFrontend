export interface Company {
  id: number;
  name: string;
  identification?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  logo?: string | null;
  urlbase?: string | null;
  state?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  delete_at?: boolean | null;

  // Backend puede enviar dbname al tope o dentro del pivot
  dbname?: string | null;

  pivot?: {
    iduser: number;
    idcompany: number;
    dbname: string;
    host?: string | null;
    dbuser?: string | null;
  };
}
