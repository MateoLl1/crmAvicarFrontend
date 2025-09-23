import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';

type WaStatus = 'connected' | 'disconnected' | 'pending';

interface WaNumberRow {
  id: string;
  name: string;
  numberE164: string;
  pipeline: string;
  status: WaStatus;
}

@Component({
  selector: 'app-whatsapp-lite-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './whatsapp-lite-dialog.component.html',
  styleUrl: './whatsapp-lite-dialog.component.css'
})
export class WhatsappLiteDialogComponent {
  activeTab = signal<'config'|'auth'>('config');
  editingBackup = signal(false);
  addingRow = signal(false);

  backupNumber = signal('+593 98 132 0257');
  pipelines = ['Embudo Counter', 'Ventas', 'Soporte'];
  rows = signal<WaNumberRow[]>([
    { id: crypto.randomUUID(), name: '+593 98 132 0257', numberE164: '+593981320257', pipeline: 'Embudo Counter', status: 'connected' }
  ]);

  saveBackupNumber(v: string) {
    const trimmed = v.trim().replace(/\s+/g,'');
    if (!/^\+[1-9]\d{6,14}$/.test(trimmed)) return;
    this.backupNumber.set(this.pretty(trimmed));
    this.editingBackup.set(false);
    // TODO: PATCH backend
  }

  addNumber(f: {name:string; number:string; pipeline:string}) {
    const n = f.number.trim();
    if (!/^\+[1-9]\d{6,14}$/.test(n)) return;
    this.rows.update(R => [...R, { id: crypto.randomUUID(), name: f.name || n, numberE164: n, pipeline: f.pipeline || this.pipelines[0], status: 'pending' }]);
    this.addingRow.set(false);
    // TODO: POST backend
  }

  removeRow(id: string) {
    this.rows.update(R => R.filter(x => x.id !== id));
    // TODO: DELETE backend
  }

  pretty(e: string){
    return e.replace(/^\+(\d{1,3})(\d{3})(\d{3})(\d+)$/, '+$1 $2 $3 $4');
  }
}
