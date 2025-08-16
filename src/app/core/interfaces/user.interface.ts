export interface UserResponse {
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
    id:             number;
    name:           string;
    email:          string;
    idcompany:      number;
    idrol:          number;
    is_super_admin: boolean;
}
