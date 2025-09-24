// chats-page.component.ts
import { Component, OnInit, inject, signal, computed, effect, HostListener } from '@angular/core';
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

  avatars = signal<Record<string, string | null | ''>>({});

  convMenuOpen = signal(false);
  attachOpen = signal(false);
  stickerOpen = signal(false);

  stickers = ['😀','😂','🥳','😍','😜','🤩','👍','🙏','🔥','💯','🎉','👏'];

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

  trackByJid = (_: number, c: WhatsappContacts) => c.remoteJid;

  ngOnInit(): void {
    this.loadInstances();
    effect(() => {
      const inst = this.instanceName();
      const list = this.filteredChats();
      if (!inst || !list?.length) return;
      const cache = this.avatars();
      for (const c of list) {
        const jid = c.remoteJid;
        if (cache[jid] === undefined) {
          const num = jid.replace('@s.whatsapp.net', '').replace(/\D/g, '');
          this.avatars.update(a => ({ ...a, [jid]: '' }));
          this.api.fetchProfilePictureUrl(inst, num).subscribe({
            next: res => this.avatars.update(a => ({ ...a, [jid]: res?.profilePictureUrl || null })),
            error: () => this.avatars.update(a => ({ ...a, [jid]: null }))
          });
        }
      }
    }, { allowSignalWrites: true });
  }

  @HostListener('document:click')
  onDocClick() {
    this.convMenuOpen.set(false);
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
  }

  toggleConvMenu(e: MouseEvent) {
    e.stopPropagation();
    this.convMenuOpen.set(!this.convMenuOpen());
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
  }

  toggleAttach(e: MouseEvent) {
    e.stopPropagation();
    this.attachOpen.set(!this.attachOpen());
    this.convMenuOpen.set(false);
    this.stickerOpen.set(false);
  }

  toggleStickers(e: MouseEvent) {
    e.stopPropagation();
    this.stickerOpen.set(!this.stickerOpen());
    this.attachOpen.set(false);
    this.convMenuOpen.set(false);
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
    this.avatars.set({});
    if (v) this.loadChats();
  }

  loadChats(): void {
    const inst = this.instanceName();
    if (!inst) return;
    this.loadingChats.set(true);
    this.api.findChats(inst, { search: '', page: 1, pageSize: 100, onlyWithMessages: true }).subscribe({
      next: list => {
        this.chats.set(list);
        this.loadingChats.set(false);
        if (list.length) this.selectChat(list[0]);
      },
      error: () => {
        this.chats.set([]);
        this.loadingChats.set(false);
      }
    });
  }

  selectChat(c: WhatsappContacts) {
    this.selectedChat.set(c);
    this.loadMessages(c.remoteJid);
    this.convMenuOpen.set(false);
  }

  loadMessages(remoteJid: string) {
    const inst = this.instanceName();
    if (!inst) return;
    this.loadingMessages.set(true);
    this.api.findMessages(inst, { remoteJid, limit: 50, cursor: null }).subscribe({
      next: res => {
        const sorted = [...(res.messages?.records ?? [])].sort(
          (a: any, b: any) => (a?.messageTimestamp ?? 0) - (b?.messageTimestamp ?? 0)
        );
        this.messages.set({ ...res.messages, records: sorted });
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
    if (r?.messageType) return r.messageType;
    return '';
  }

  recordTime(r: any): string {
    const ts = r?.messageTimestamp ? Number(r.messageTimestamp) * 1000 : Date.now();
    return new Date(ts).toLocaleString();
  }

  getAvatar(c: WhatsappContacts): string | null {
    const v = this.avatars()[c.remoteJid];
    return v || null;
  }
}
