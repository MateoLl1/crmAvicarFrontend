export interface ApiResponse<T> {
  data?: any;
  msg?: Message;
  current_page?: number;
  last_page?: number;
  total?: number;
  from?: number;
}

interface Message {
  summary: string;
  detail: string;
  code: string;
}
