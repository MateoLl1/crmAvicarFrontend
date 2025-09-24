import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environments } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { CreateWaAccountPayload, WaAccount, WhatsappContacts, WhatsappSendMessage } from '../../interfaces/whatsapp.interfaces';
import { WhatsappMessages } from '../../interfaces/whatsapp.messages.interfaces';

export type WaConnState = 'connecting' | 'open' | 'close' | 'qr' | string;

@Injectable({ providedIn: 'root' })
export class WhatsappApiService {
  private http = inject(HttpClient);
  private base = `${environments.apiBaseUrl}/api/v1/whatsapp`;

  createAccount(payload: CreateWaAccountPayload): Observable<{ message: string; data: WaAccount }> {
    const phone = payload.phone_number.replace(/[^\d+]/g, '');
    return this.http.post<{ message: string; data: WaAccount }>(`${this.base}/accounts`, {
      ...payload,
      phone_number: phone.startsWith('+') ? phone.slice(1) : phone,
    });
  }

  listAccounts(): Observable<{ data: WaAccount[] }> {
    return this.http.get<{ data: WaAccount[] }>(`${this.base}/accounts`);
  }

  connectInstance(instanceName: string, e164Number: string): Observable<{ pairingCode?: string; code?: string; base64?: string }> {
    const toNumber = e164Number.replace(/[^\d+]/g, '').replace(/^\+/, '');
    return this.http.get<{ pairingCode?: string; code?: string; base64?: string }>(
      `${this.base}/instance/connect/${encodeURIComponent(instanceName)}?number=${encodeURIComponent(toNumber)}`
    );
  }

  getConnectionState(instanceName: string): Observable<{ instance: { instanceName: string; state: WaConnState } }> {
    return this.http.get<{ instance: { instanceName: string; state: WaConnState } }>(
      `${this.base}/instance/connectionState/${encodeURIComponent(instanceName)}`
    );
  }

  deleteInstance(instanceName: string): Observable<{ message: string; provider?: unknown }> {
    return this.http.delete<{ message: string; provider?: unknown }>(
      `${this.base}/instance/delete/${encodeURIComponent(instanceName)}`
    );
  }

  findChats(instanceName: string, body: { search: string; page: number; pageSize: number; onlyWithMessages: boolean }): Observable<WhatsappContacts[]> {
    return this.http.post<WhatsappContacts[]>(`${this.base}/chat/findChats/${encodeURIComponent(instanceName)}`, body);
  }

  findMessages(instanceName: string, body: { remoteJid: string; limit: number; cursor: string | null }): Observable<WhatsappMessages> {
    return this.http.post<WhatsappMessages>(`${this.base}/chat/findMessages/${encodeURIComponent(instanceName)}`, body);
  }

  sendText(instanceName: string, toE164OrRemote: string, text: string, linkPreview = false): Observable<WhatsappSendMessage> {
    const num = toE164OrRemote.includes('@') ? toE164OrRemote.replace('@s.whatsapp.net', '').replace(/[^\d]/g, '') : toE164OrRemote.replace(/[^\d]/g, '');
    return this.http.post<WhatsappSendMessage>(`${this.base}/message/sendText/${encodeURIComponent(instanceName)}`, {
      number: num,
      text,
      linkPreview
    });
  }

  // === Perfil / avatar ===
  fetchProfilePictureUrl(instance: string, number: string): Observable<any> {
    return this.http.post<any>(`${this.base}/profile/fetchProfilePictureUrl`, {
      instance,
      number
    });
  }
}
