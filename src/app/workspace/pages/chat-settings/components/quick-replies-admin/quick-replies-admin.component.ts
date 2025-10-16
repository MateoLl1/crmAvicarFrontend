import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { QuickRepliesService } from '../../../../../core/services/chat/quick-replies.service';
import { Paginated, QuickReply } from '../../../../../core/interfaces/chat-metadata.interfaces';

@Component({
  selector: 'app-quick-replies-admin',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './quick-replies-admin.component.html',
  styleUrls: ['./quick-replies-admin.component.css']
})
export class QuickRepliesAdminComponent implements OnInit {
  private svc = inject(QuickRepliesService);

  listing = signal<Paginated<QuickReply> | null>(null);
  loading = signal(false);
  q = signal('');

  fTitle = signal('');
  fShortcut = signal('');
  fContent = signal('');
  fVisibility = signal<'global'|'restricted'>('global');
  fChannelType = signal<string>('');
  fChannelAccountId = signal<number | null>(null);
  fLocale = signal<string>('');
  fOrder = signal<number | null>(0);
  fActive = signal(true);

  editId = signal<number | null>(null);
  eTitle = signal('');
  eShortcut = signal('');
  eContent = signal('');
  eVisibility = signal<'global'|'restricted'>('global');
  eChannelType = signal<string>('');
  eChannelAccountId = signal<number | null>(null);
  eLocale = signal<string>('');
  eOrder = signal<number | null>(0);
  eActive = signal(true);

  ngOnInit(): void { this.search(); }

  private parseNumFromEvent(e: Event): number {
    const n = parseFloat((e.target as HTMLInputElement).value);
    return isNaN(n) ? 0 : n;
  }

  setFChannelAccountIdFromEvent(e: Event) { this.fChannelAccountId.set(this.parseNumFromEvent(e)); }
  setFOrderFromEvent(e: Event)            { this.fOrder.set(this.parseNumFromEvent(e)); }
  setEChannelAccountIdFromEvent(e: Event) { this.eChannelAccountId.set(this.parseNumFromEvent(e)); }
  setEOrderFromEvent(e: Event)            { this.eOrder.set(this.parseNumFromEvent(e)); }

  search() {
    this.loading.set(true);
    this.svc.search({ q: this.q().trim() || undefined, per_page: 100 }).subscribe({
      next: res => { this.listing.set(res); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  create() {
    const payload = {
      title: this.fTitle().trim(),
      shortcut: this.fShortcut().trim(),
      content: this.fContent(),
      visibility: this.fVisibility(),
      channel_type: this.fChannelType().trim() || null,
      channel_account_id: this.fChannelAccountId(),
      locale: this.fLocale().trim() || null,
      sort_order: this.fOrder() ?? 0,
      is_active: this.fActive()
    };
    if (!payload.title || !payload.shortcut || !payload.content) return;
    this.svc.store(payload as any).subscribe({ next: () => { this.resetForm(); this.search(); } });
  }

  startEdit(r: QuickReply) {
    this.editId.set(r.id);
    this.eTitle.set(r.title);
    this.eShortcut.set(r.shortcut);
    this.eContent.set(r.content);
    this.eVisibility.set(r.visibility);
    this.eChannelType.set(r.channel_type || '');
    this.eChannelAccountId.set(r.channel_account_id ?? null);
    this.eLocale.set(r.locale || '');
    this.eOrder.set(r.sort_order ?? 0);
    this.eActive.set(!!r.is_active);
  }

  cancelEdit() { this.editId.set(null); }

  saveEdit(id: number) {
    const payload: Partial<QuickReply> = {
      title: this.eTitle().trim() || undefined,
      shortcut: this.eShortcut().trim() || undefined,
      content: this.eContent(),
      visibility: this.eVisibility(),
      channel_type: this.eChannelType().trim() || null,
      channel_account_id: this.eChannelAccountId(),
      locale: this.eLocale().trim() || null,
      sort_order: this.eOrder() ?? 0,
      is_active: this.eActive()
    };
    this.svc.update(id, payload).subscribe({ next: () => { this.editId.set(null); this.search(); } });
  }

  remove(id: number) { this.svc.destroy(id).subscribe({ next: () => this.search() }); }

  resetForm() {
    this.fTitle.set(''); this.fShortcut.set(''); this.fContent.set('');
    this.fVisibility.set('global'); this.fChannelType.set('');
    this.fChannelAccountId.set(null); this.fLocale.set('');
    this.fOrder.set(0); this.fActive.set(true);
  }
}
