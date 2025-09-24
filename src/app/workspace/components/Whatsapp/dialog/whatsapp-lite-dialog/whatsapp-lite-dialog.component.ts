import { Component, signal, computed, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { WhatsappApiService } from '../../../../../core/services/Whatsapp/whatsapp-api.service';

type WaStatus = 'connected' | 'disconnected' | 'pending';

interface WaNumberRow {
  id: string;
  name: string;          // nombre visible
  numberE164: string;
  pipeline: string;
  status: WaStatus;
  instanceName: string;  // clave para relacionar con Evolution
}

interface Country {
  iso2: string;
  name: string;
  dialCode: string;
}

@Component({
  selector: 'app-whatsapp-lite-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './whatsapp-lite-dialog.component.html',
  styleUrl: './whatsapp-lite-dialog.component.css'
})
export class WhatsappLiteDialogComponent implements OnDestroy {
  private api = inject(WhatsappApiService);

  addingRow = signal(false);
  loading = signal(false);
  lastMessage = signal<string | null>(null);
  lastError = signal<string | null>(null);

  pipelines = ['Embudo Counter', 'Ventas', 'Soporte'];

  readonly countries: Country[] = [
    { iso2: 'EC', name: 'Ecuador', dialCode: '593' },
    { iso2: 'PE', name: 'Perú', dialCode: '51' },
    { iso2: 'CO', name: 'Colombia', dialCode: '57' },
    { iso2: 'MX', name: 'México', dialCode: '52' },
    { iso2: 'AR', name: 'Argentina', dialCode: '54' },
    { iso2: 'CL', name: 'Chile', dialCode: '56' },
    { iso2: 'US', name: 'Estados Unidos', dialCode: '1' },
    { iso2: 'ES', name: 'España', dialCode: '34' }
  ];

  newCountryIso = signal<Country['iso2']>('EC');
  newRawPhone = signal<string>('');
  selectedCountry = computed<Country | null>(() => this.countries.find(c => c.iso2 === this.newCountryIso()) ?? null);
  selectedDialCode = computed<string>(() => this.selectedCountry()?.dialCode ?? '');
  prefixText = computed<string>(() => this.selectedDialCode() ? `+${this.selectedDialCode()}` : '');
  placeholderText = computed<string>(() => '9…');
  previewE164 = computed<string>(() => this.toE164(this.newRawPhone(), this.newCountryIso()) ?? '');

  rows = signal<WaNumberRow[]>([]);

  activeInstanceName = signal<string | null>(null);
  qrBase64 = signal<string | null>(null);
  pairingCode = signal<string | null>(null);
  connState = signal<string | null>(null);
  showQr = signal<boolean>(true);

  private pollTimer: any;
  private pollAttempts = 0;
  private readonly maxPollAttempts = 60; // ~2 min a 2s

  ngOnDestroy(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
  }

  private toE164(raw: string, countryIso: string): string | null {
    if (!raw) return null;
    const onlyPlus = raw.replace(/[^\d+]/g, '');
    if (onlyPlus.startsWith('+')) {
      const digits = onlyPlus.replace(/[^\d]/g, '');
      return /^[1-9]\d{6,14}$/.test(digits) ? `+${digits}` : null;
    }
    let local = raw.replace(/\D/g, '');
    local = local.replace(/^0+/, '');
    const country = this.countries.find(c => c.iso2 === countryIso);
    if (!country) return null;
    const combined = `${country.dialCode}${local}`;
    return /^[1-9]\d{6,14}$/.test(combined) ? `+${combined}` : null;
  }

  private slug(value: string): string {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  }

  private makeInstanceName(displayName: string): string {
    // Sin sufijo, exactamente el nombre normalizado
    const s = this.slug(displayName);
    return s || 'wa';
  }

  onSubmit(name: string, number: string, pipeline: string, countryIso: string) {
    this.lastMessage.set(null);
    this.lastError.set(null);

    const trimmedName = (name || '').trim();
    if (!trimmedName) {
      this.lastError.set('Nombre requerido');
      return;
    }

    const e164 = this.toE164(number, countryIso);
    if (!e164) {
      this.lastError.set('Número inválido');
      return;
    }

    const instance = this.makeInstanceName(trimmedName);
    this.activeInstanceName.set(instance);
    this.loading.set(true);
    this.qrBase64.set(null);
    this.pairingCode.set(null);
    this.connState.set(null);
    this.showQr.set(true);

    this.api.createAccount({
      instance_name: instance,
      phone_number: e164,
      display_name: trimmedName,
      is_default: false,
      visibility: 'global'
    }).subscribe({
      next: () => {
        this.rows.update(R => [
          ...R,
          {
            id: crypto.randomUUID(),
            name: trimmedName,
            numberE164: e164,
            pipeline,
            status: 'pending',
            instanceName: instance
          }
        ]);

        this.api.connectInstance(instance, e164).subscribe({
          next: (qr) => {
            this.pairingCode.set(qr.pairingCode ?? qr.code ?? null);
            this.qrBase64.set(qr.base64 ?? null);
            this.loading.set(false);
            this.startPollingConnection(instance);
          },
          error: () => {
            this.lastError.set('No se pudo obtener el QR');
            this.loading.set(false);
          }
        });
      },
      error: (err) => {
        this.lastError.set('No se pudo crear la instancia');
        this.loading.set(false);
        console.error(err);
      }
    });

    this.addingRow.set(false);
    this.newRawPhone.set('');
  }

  private startPollingConnection(instance: string) {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollAttempts = 0;

    const checkOnce = () => {
      this.pollAttempts++;
      this.api.getConnectionState(instance).subscribe({
        next: (res) => {
          const state = (res.instance?.state || '').toLowerCase();
          this.connState.set(state);

          const isOpen = state === 'open' || state === 'connected';
          if (isOpen) {
            this.rows.update(R =>
              R.map(row =>
                row.instanceName === instance && row.status !== 'connected'
                  ? { ...row, status: 'connected' }
                  : row
              )
            );
            if (this.pollTimer) clearInterval(this.pollTimer);
            this.lastMessage.set('Conectado');
          } else if (this.pollAttempts >= this.maxPollAttempts) {
            if (this.pollTimer) clearInterval(this.pollTimer);
            this.lastError.set('Tiempo de espera agotado verificando el estado.');
          }
        },
        error: (err) => console.error(err)
      });
    };

    checkOnce();
    this.pollTimer = setInterval(checkOnce, 2000);
  }

  toggleQr() {
    this.showQr.update(v => !v);
  }

  removeRow(id: string) {
    this.rows.update(R => R.filter(x => x.id !== id));
  }
}
