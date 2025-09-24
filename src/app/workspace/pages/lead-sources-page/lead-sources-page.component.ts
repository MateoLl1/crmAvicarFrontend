import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SourcePickerDialogComponent } from '../../components/Whatsapp/dialog/source-picker-dialog/source-picker-dialog.component';
import { WhatsappLiteDialogComponent } from '../../components/Whatsapp/dialog/whatsapp-lite-dialog/whatsapp-lite-dialog.component';
import { WhatsappApiService } from '../../../core/services/Whatsapp/whatsapp-api.service';

interface ConnectedSource {
  id: string;
  display: string;
  type: 'whatsapp' | 'instagram' | 'tiktok' | 'telegram' | 'facebook' | 'viber' | 'wechat' | 'webforms' | 'webchat';
  note?: string;
}

@Component({
  selector: 'app-lead-sources-page',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './lead-sources-page.component.html',
  styleUrl: './lead-sources-page.component.css'
})
export class LeadSourcesPageComponent implements OnInit {
  private readonly dialog = inject(MatDialog);
  private readonly waApi = inject(WhatsappApiService);

  sources = signal<ConnectedSource[]>([]);

  ngOnInit(): void {
    this.loadConnectedSources();
  }

  loadConnectedSources(): void {
    this.waApi.listAccounts().subscribe({
      next: (res) => {
        const mapped: ConnectedSource[] = (res.data || []).map(a => ({
          id: String(a.id),
          display: a.display_name ? `${a.display_name} · +${a.phone_number}` : `+${a.phone_number}`,
          type: 'whatsapp',
          note: 'WhatsApp'
        }));
        this.sources.set(mapped);
      },
      error: () => {
        this.sources.set([]);
      }
    });
  }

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
      }
    });
  }

  openWhatsappSetup(): void {
    const ref = this.dialog.open(WhatsappLiteDialogComponent, {
      width: '980px',
      maxWidth: '98vw',
      height: '80vh',
      panelClass: 'sv-dialog',
      autoFocus: false
    });
    ref.afterClosed().subscribe(() => this.loadConnectedSources());
  }
}
