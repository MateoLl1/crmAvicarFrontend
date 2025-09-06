export interface DepartureInterfaces {
  data: Departure[];
  links: Links;
  meta: Meta;
  msg: Msg;
}

export interface Departure {
  id: number;
  name: string;
  state: boolean;
}

export interface Links {
  first: string;
  last: string;
  prev: null;
  next: null;
}

export interface Meta {
  current_page: number;
  from: number;
  last_page: number;
  links: Link[];
  path: string;
  per_page: number;
  to: number;
  total: number;
  total_all: number;
}

export interface Link {
  url: null | string;
  label: string;
  page: number | null;
  active: boolean;
}

export interface Msg {
  summary: string;
  detail: string;
  code: string;
}
