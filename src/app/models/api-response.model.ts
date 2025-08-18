export interface ApiResponse<T> {
  data?: any;
  msg?: Message;
  current_page?: number;
  meta?: PaginationMeta;
  links?: any;
}

interface Message {
  summary: string;
  detail: string;
  code: string;
}


interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  total_all: number;
  from?: number;
  to?: number;
  links?: any[];
}
