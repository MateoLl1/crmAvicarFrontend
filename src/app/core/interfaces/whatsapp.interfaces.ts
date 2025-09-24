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


export interface WhatsappContacts {
    id:            string;
    remoteJid:     string;
    name:          null | string;
    labels:        null;
    createdAt:     Date;
    updatedAt:     Date;
    pushName:      null | string;
    profilePicUrl: null | string;
}


export interface WhatsappSendMessage {
    key:              Key;
    pushName:         string;
    message:          Message;
    contextInfo:      null;
    messageType:      string;
    messageTimestamp: number;
    instanceId:       string;
    source:           string;
}

export interface Key {
    remoteJid: string;
    fromMe:    boolean;
    id:        string;
}

export interface Message {
    conversation: string;
}
