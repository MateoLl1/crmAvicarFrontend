export interface CreateWaAccountPayload {
  instance_name: string;
  phone_number: string;
  display_name: string;
  is_default: boolean;
  visibility: 'global' | 'restricted';
}

export interface WaAccount {
  id: number;
  channel_type: 'whatsapp';
  provider: 'evolution';
  external_key: string;
  phone_number: string;
  display_name: string;
  status: string;
  is_default: boolean;
  visibility: 'global' | 'restricted';
  created_at: string;
  updated_at: string;
}
