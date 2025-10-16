export interface CustomerType {
  id: number;
  name: string;
  color: string | null;
  sort_order: number;
  is_active: boolean;
  delete_at: boolean;
}

export interface LeadLabel {
  id: number;
  name: string;
  color: string | null;
  sort_order: number;
  is_active: boolean;
  delete_at: boolean;
}

export interface QuickReply {
  id: number;
  title: string;
  shortcut: string;
  content: string;
  channel_type: string | null;
  channel_account_id: number | null;
  visibility: 'global' | 'restricted';
  locale: string | null;
  sort_order: number;
  is_active: boolean;
  delete_at: boolean;
}

export interface Paginated<T> {
  meta: { total: number; per_page: number; current_page: number; last_page: number };
  data: T[];
}

export interface ClientCustomerTypeShowParams {
  channel_type: string;
  channel_account_id: number;
  remote_id: string;
}

export interface ClientCustomerTypeUpdatePayload extends ClientCustomerTypeShowParams {
  customer_type_id: number | null;
}

export interface ClientLabelsIndexParams {
  channel_type: string;
  channel_account_id: number;
  remote_id: string;
}

export interface ClientLabelsAttachPayload extends ClientLabelsIndexParams {
  label_ids: number[];
}

export interface ClientLabelsDetachPayload extends ClientLabelsIndexParams {
  label_id: number;
}
