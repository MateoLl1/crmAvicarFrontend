import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environments } from '../../../../environments/environment';
import { Observable, switchMap } from 'rxjs';
import { CreateWaAccountPayload, WaAccount, WhatsappSendMessage } from '../../interfaces/whatsapp.interfaces';

export type WaConnState = 'connecting' | 'open' | 'close' | 'qr' | string;

@Injectable({ providedIn: 'root' })
export class WhatsappApiService {
  private http = inject(HttpClient);
  private base = `${environments.apiBaseUrl}/api/v1/whatsapp`;

  private toNumber(toE164OrRemote: string): string {
    if (!toE164OrRemote) return '';
    const cleaned = toE164OrRemote.includes('@')
      ? toE164OrRemote.replace('@s.whatsapp.net', '').replace(/[^0-9]/g, '')
      : toE164OrRemote.replace(/[^\d+]/g, '').replace(/^\+/, '');
    return cleaned;
  }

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

  sendText(instanceName: string, toE164OrRemote: string, text: string, linkPreview = false): Observable<WhatsappSendMessage> {
    const num = this.toNumber(toE164OrRemote);
    return this.http.post<WhatsappSendMessage>(`${this.base}/message/sendText/${encodeURIComponent(instanceName)}`, {
      number: num,
      text,
      linkPreview
    });
  }

  sendMediaMultipart(instanceName: string, form: FormData): Observable<any> {
    return this.http.post<any>(`${this.base}/message/sendMedia/${encodeURIComponent(instanceName)}`, form);
  }

  sendWhatsAppAudio(instanceName: string, toE164OrRemote: string, audioUrl: string): Observable<any> {
    const num = this.toNumber(toE164OrRemote);
    return this.http.post<any>(`${this.base}/message/sendWhatsAppAudio/${encodeURIComponent(instanceName)}`, {
      number: num,
      audio: audioUrl
    });
  }

  sendLocation(
    instanceName: string,
    toE164OrRemote: string,
    loc: { name: string; address: string; latitude: number; longitude: number }
  ): Observable<any> {
    const num = this.toNumber(toE164OrRemote);
    return this.http.post<any>(`${this.base}/message/sendLocation/${encodeURIComponent(instanceName)}`, {
      number: num,
      ...loc
    });
  }

  fetchProfilePictureUrl(instance: string, number: string): Observable<any> {
    return this.http.post<any>(`${this.base}/profile/fetchProfilePictureUrl`, { instance, number });
  }

  retryAttachmentDownload(id: string): Observable<{ id?: string; public_url?: string; data?: { id: string; public_url: string } }> {
    return this.http.post<{ id?: string; public_url?: string; data?: { id: string; public_url: string } }>(
      `${this.base}/attachments/${encodeURIComponent(id)}/retry-download`, {}
    );
  }

  // === NUEVO: SYNC CHATS y luego LISTA desde DB ===
  syncFindChats(
    instanceName: string,
    opts: { page?: number; pageSize?: number; onlyWithMessages?: boolean; per_page?: number; order?: 'asc' | 'desc' }
  ): Observable<{ meta: any; data: any[] }> {
    const body = {
      page: opts.page ?? 1,
      pageSize: opts.pageSize ?? 200,
      onlyWithMessages: opts.onlyWithMessages ?? true
    };
    return this.http
      .post<any>(`${this.base}/chat/syncFindChats/${encodeURIComponent(instanceName)}`, body)
      .pipe(switchMap(() => this.listDbConversations(instanceName, opts.per_page ?? 50, 1)));
  }

  // === FALTABA: SYNC MESSAGES ===
  syncMessages(
    instanceName: string,
    remoteJid: string,
    page = 1,
    offset = 50
  ): Observable<{ message: string; summary: { created: number; updated: number } }> {
    return this.http.post<{ message: string; summary: { created: number; updated: number } }>(
      `${this.base}/chat/syncMessages/${encodeURIComponent(instanceName)}`,
      { where: { key: { remoteJid } }, page, offset }
    );
  }

  listDbConversations(instanceName: string, perPage = 20, page = 1): Observable<{ meta: any; data: any[] }> {
    const url = `${this.base}/conversations?instance=${encodeURIComponent(instanceName)}&per_page=${perPage}&page=${page}`;
    return this.http.get<{ meta: any; data: any[] }>(url);
  }

  listDbMessages(conversationId: number, params: { order?: 'asc' | 'desc'; per_page?: number; page?: number } = {}): Observable<{ meta: any; data: any[] }> {
    const order = params.order ?? 'asc';
    const per = params.per_page ?? 100;
    const page = params.page ?? 1;
    const url = `${this.base}/conversations/${conversationId}/messages?order=${order}&per_page=${per}&page=${page}`;
    return this.http.get<{ meta: any; data: any[] }>(url);
  }
}
