import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { WhatsappApiService } from '../../../core/services/Whatsapp/whatsapp-api.service';
import { WaAccount, WhatsappContacts } from '../../../core/interfaces/whatsapp.interfaces';
import { WhatsappMessages } from '../../../core/interfaces/whatsapp.messages.interfaces';

@Component({
  selector: 'app-chats-page',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './chats-page.component.html',
  styleUrl: './chats-page.component.css'
})
export class ChatsPageComponent implements OnInit {
  private api = inject(WhatsappApiService);

  instances = signal<WaAccount[]>([]);
  instanceName = signal<string | null>(null);

  loadingChats = signal(false);
  search = signal('');
  chats = signal<WhatsappContacts[]>([]);
  selectedChat = signal<WhatsappContacts | null>(null);

  loadingMessages = signal(false);
  messages = signal<WhatsappMessages['messages'] | null>(null);
  composing = signal('');
  sending = signal(false);

  readonly filteredChats = computed(() => {
    const q = this.search().toLowerCase().trim();
    const list = this.chats();
    if (!q) return list;
    return list.filter(c =>
      (c.name || '').toLowerCase().includes(q) ||
      (c.pushName || '').toLowerCase().includes(q) ||
      (c.remoteJid || '').toLowerCase().includes(q)
    );
  });

  ngOnInit(): void {
    this.loadInstances();
  }

  loadInstances(): void {
    this.api.listAccounts().subscribe({
      next: res => {
        const data = res.data || [];
        this.instances.set(data);
        const first = data[0]?.external_key || null;
        this.instanceName.set(first);
        if (first) this.loadChats();
      },
      error: () => {
        this.instances.set([]);
        this.instanceName.set(null);
      }
    });
  }

  onChangeInstance(v: string) {
    this.instanceName.set(v || null);
    this.selectedChat.set(null);
    this.messages.set(null);
    if (v) this.loadChats();
  }

  loadChats(): void {
    const inst = this.instanceName();
    if (!inst) return;
    this.loadingChats.set(true);
    this.api.findChats(inst, { search: '', page: 1, pageSize: 100, onlyWithMessages: true }).subscribe({
      next: list => {
        this.chats.set(list || []);
        this.loadingChats.set(false);
      },
      error: () => {
        this.chats.set([]);
        this.loadingChats.set(false);
      }
    });
  }

  selectChat(c: WhatsappContacts) {
    this.selectedChat.set(c);
    this.messages.set({ total: 0, pages: 0, currentPage: 1, records: [] });
    this.composing.set('');
    this.loadMessages(c.remoteJid);
  }

  loadMessages(remoteJid: string) {
    const inst = this.instanceName();
    if (!inst || !remoteJid) return;
    this.loadingMessages.set(true);
    this.api.findMessages(inst, { remoteJid, limit: 50, cursor: null }).subscribe({
      next: res => {
        this.messages.set(res?.messages ?? { total: 0, pages: 0, currentPage: 1, records: [] });
        this.loadingMessages.set(false);
        setTimeout(() => {
          const pane = document.querySelector('.msg-scroll') as HTMLElement | null;
          if (pane) pane.scrollTop = pane.scrollHeight;
        }, 0);
      },
      error: () => {
        this.messages.set({ total: 0, pages: 0, currentPage: 1, records: [] });
        this.loadingMessages.set(false);
      }
    });
  }

  sendMessage() {
    const text = this.composing().trim();
    const inst = this.instanceName();
    const chat = this.selectedChat();
    if (!text || !inst || !chat) return;
    this.sending.set(true);
    this.api.sendText(inst, chat.remoteJid, text, false).subscribe({
      next: () => {
        this.composing.set('');
        this.sending.set(false);
        this.loadMessages(chat.remoteJid);
      },
      error: () => {
        this.sending.set(false);
      }
    });
  }

  jidToTitle(c: WhatsappContacts): string {
    const name = c.name || c.pushName;
    if (name) return name;
    const num = c.remoteJid.replace('@s.whatsapp.net', '').replace(/[^0-9]/g, '');
    return `+${num}`;
  }

  recordKeyId(r: any): string {
    return r?.key?.id || r?.id || crypto.randomUUID();
  }

  isFromMe(r: any): boolean {
    return !!r?.key?.fromMe;
  }

  recordText(r: any): string {
    if (r?.message?.conversation) return r.message.conversation;
    if (r?.message?.imageMessage?.caption) return r.message.imageMessage.caption;
    if (r?.message?.videoMessage?.caption) return r.message.videoMessage.caption;
    return r?.messageType || '';
  }

  recordTime(r: any): string {
    const ts = r?.messageTimestamp ? Number(r.messageTimestamp) * 1000 : Date.now();
    return new Date(ts).toLocaleString();
  }

  onComposerKeydown(ev: KeyboardEvent) {
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      this.sendMessage();
    }
  }

  trackByJid = (_: number, c: WhatsappContacts) => c.remoteJid;
}
