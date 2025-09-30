export interface UserAuthResponse {
    user:      User;
    companies: Company[];
    token:     string;
}

export interface Company {
    id:     number;
    name:   string;
    dbname: string;
}

export interface User {
  id?:             number;
  name:            string;
  password:        string;
  email:           string;
  idcompany?:      number;
  idrol?:          number;
  is_super_admin: boolean;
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
    user:    User;
    company: Company;
    token:   string;
}

