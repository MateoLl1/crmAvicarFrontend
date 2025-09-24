import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SourcePickerDialogComponent } from '../../components/Whatsapp/dialog/source-picker-dialog/source-picker-dialog.component';
import { WhatsappLiteDialogComponent } from '../../components/Whatsapp/dialog/whatsapp-lite-dialog/whatsapp-lite-dialog.component';


interface ConnectedSource {
  id: string;                 // ej: 'whatsapp'
  display: string;            // ej: '+593981320257'
  type: 'whatsapp' | 'instagram' | 'tiktok' | 'telegram' | 'facebook' | 'viber' | 'wechat' | 'webforms' | 'webchat';
  note?: string;              // Messenger / Widget etc.
}

@Component({
  selector: 'app-lead-sources-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './lead-sources-page.component.html',
  styleUrl: './lead-sources-page.component.css'
})
export class LeadSourcesPageComponent {
  private readonly dialog = inject(MatDialog);



  // Fuentes ya conectadas (UI demo)
  sources = signal<ConnectedSource[]>([
    { id: 'kommo-demo', display: 'Kommo Demo', type: 'whatsapp', note: 'Messenger' },
    { id: 'wa-1', display: '+593981320257', type: 'whatsapp', note: 'Widget' },
  ]);

  openAddSources(): void {
    const ref = this.dialog.open(SourcePickerDialogComponent, {
      width: '860px',
      maxWidth: '95vw',
      panelClass: 'sv-dialog',
      autoFocus: false
    });

    ref.afterClosed().subscribe(sel => {
      if (!sel) return;
      if (sel.type === 'whatsapp') {
        this.openWhatsappSetup();
      } else {
        // Aquí puedes tratar otras fuentes
        console.log('Fuente seleccionada:', sel.type);
      }
    });
  }

  openWhatsappSetup(): void {
    this.dialog.open(WhatsappLiteDialogComponent, {
      width: '980px',
      maxWidth: '98vw',
      height: '80vh',
      panelClass: 'sv-dialog',
      autoFocus: false
    });
  }
}
