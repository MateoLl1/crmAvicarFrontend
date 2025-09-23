import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

type WaStatus = 'connected' | 'disconnected' | 'pending';

interface WaNumberRow {
  id: string;
  name: string;
  numberE164: string;   // +593981320257
  pipeline: string;     // Embudo asignado
  status: WaStatus;
}

@Component({
  selector: 'app-lead-sources-page',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lead-sources-page.component.html',
  styleUrl: './lead-sources-page.component.css'
})
export class LeadSourcesPageComponent {
  // ---- Estado UI ----
  activeTab = signal<'config' | 'auth'>('config');
  editingBackup = signal(false);
  addingRow = signal(false);

  // ---- Datos “demo” (reemplaza por API) ----
  backupNumber = signal('+593 98 132 0257');
  pipelines = ['Embudo Counter', 'Ventas', 'Soporte'];

  rows = signal<WaNumberRow[]>([
    { id: crypto.randomUUID(), name: '+593 98 132 0257', numberE164: '+593981320257', pipeline: 'Embudo Counter', status: 'connected' }
  ]);

  hasConnected = computed(() => this.rows().some(r => r.status === 'connected'));

  // ---- Acciones (conecta aquí tu backend) ----
  saveBackupNumber(value: string) {
    const trimmed = value.trim();
    if (!/^\+[1-9]\d{6,14}$/.test(trimmed.replace(/\s+/g, ''))) return;
    // TODO: PATCH /whatsapp/backup-number
    this.backupNumber.set(this.prettyE164(trimmed));
    this.editingBackup.set(false);
  }

  addNumber(form: { name: string; number: string; pipeline: string }) {
    const number = form.number.trim();
    if (!/^\+[1-9]\d{6,14}$/.test(number)) return;
    // TODO: POST /whatsapp/accounts (ChannelAccountService->createWhatsappAccount)
    this.rows.update(list => [
      ...list,
      {
        id: crypto.randomUUID(),
        name: form.name?.trim() || number,
        numberE164: number,
        pipeline: form.pipeline || this.pipelines[0],
        status: 'pending'
      }
    ]);
    this.addingRow.set(false);
  }

  removeRow(id: string) {
    // TODO: DELETE /whatsapp/accounts/{id}
    this.rows.update(list => list.filter(x => x.id !== id));
  }

  // Utilidad estética para mostrar espaciado en E.164
  prettyE164(e: string) {
    const c = e.replace(/\s+/g,'');
    return c.replace(/^\+(\d{1,3})(\d{3})(\d{3})(\d+)$/, '+$1 $2 $3 $4');
  }
}
