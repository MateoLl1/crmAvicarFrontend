import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environments } from '../../../environments/environment.development';
import { Observable } from 'rxjs';
import { CreateWaAccountPayload, WaAccount } from '../../interfaces/whatsapp.interfaces';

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
}
