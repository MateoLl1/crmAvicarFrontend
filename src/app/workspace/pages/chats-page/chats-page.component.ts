import { Component, OnInit, ViewChild, ElementRef, inject, signal, computed, effect, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { WhatsappApiService } from '../../../core/services/Whatsapp/whatsapp-api.service';
import { WaAccount } from '../../../core/interfaces/whatsapp.interfaces';
import { environments } from '../../../../environments/environment';
import { EmojiService } from '../../../core/services/Whatsapp/emoji.service';
import { CustomerTypesService } from '../../../core/services/chat/customer-types.service';
import { LeadLabelsService } from '../../../core/services/chat/lead-labels.service';
import { QuickRepliesService } from '../../../core/services/chat/quick-replies.service';
import { ClientTaggingService } from '../../../core/services/chat/client-tagging.service';
import { CustomerType, LeadLabel, QuickReply } from '../../../core/interfaces/chat-metadata.interfaces';

type MediaKind = 'image' | 'video' | 'document' | 'audio';

@Component({
  selector: 'app-chats-page',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './chats-page.component.html',
  styleUrl: './chats-page.component.css'
})
export class ChatsPageComponent implements OnInit {
  private api = inject(WhatsappApiService);
  private emojiSvc = inject(EmojiService);
  private ctSvc = inject(CustomerTypesService);
  private llSvc = inject(LeadLabelsService);
  private qrSvc = inject(QuickRepliesService);
  private tagging = inject(ClientTaggingService);

  private readonly DEBUG = true;
  private dlog = (...a: any[]) => { if (this.DEBUG) console.log('[ChatsPage]', ...a); };

  @ViewChild('docInput') docInput!: ElementRef<HTMLInputElement>;
  @ViewChild('imgInput') imgInput!: ElementRef<HTMLInputElement>;
  @ViewChild('vidInput') vidInput!: ElementRef<HTMLInputElement>;
  @ViewChild('audInput') audInput!: ElementRef<HTMLInputElement>;
  @ViewChild('msgScroll') msgScroll!: ElementRef<HTMLElement>;
  @ViewChild('composer') composerRef!: ElementRef<HTMLTextAreaElement>;

  instances = signal<WaAccount[]>([]);
  instanceName = signal<string | null>(null);

  loadingChats = signal(false);
  search = signal('');
  chats = signal<any[]>([]);
  selectedChat = signal<any | null>(null);

  loadingMessages = signal(false);
  messages = signal<{ meta: any; data: any[] } | null>(null);
  page = signal(1);
  offset = signal(50);

  composing = signal('');
  sending = signal(false);

  avatars = signal<Record<string, string | null | ''>>({});

  convMenuOpen = signal(false);
  attachOpen = signal(false);
  stickerOpen = signal(false);
  locationOpen = signal(false);

  locName = signal('');
  locAddress = signal('');
  locLat = signal<number | null>(null);
  locLng = signal<number | null>(null);

  stickers = signal<string[]>([]);

  pendingMedia = signal<{ file: File; kind: MediaKind } | null>(null);
  previewUrl = signal<string | null>(null);

  stickBottom = signal(true);
  justOpenedConv = signal(false);

  failedMedia = signal<Record<string, boolean>>({});

  private attUrlCache = new Map<number, string>();

  private keyMemo = new WeakMap<any, string>();
  private keySeq = 1;

  private bottomTimer: any = null;

  readonly selectedAccount = computed(() => {
    const inst = this.instanceName();
    const acc = this.instances().find(a => a.external_key === inst) || null;
    if (this.DEBUG) this.dlog('selectedAccount', acc);
    return acc;
  });

  readonly canSend = computed(() => !!this.composing().trim() || !!this.pendingMedia());

  customerTypes = signal<CustomerType[]>([]);
  selectedTypeFilter = signal<number | null>(null);
  private typeByJid = signal<Record<string, number | null>>({});

  allLabels = signal<LeadLabel[]>([]);
  contactLabels = signal<LeadLabel[]>([]);
  labelPickerOpen = signal(false);
  labelSearch = signal('');
  selectedCustomerTypeId = signal<number | null>(null);

  quickOpen = signal(false);
  quickActive = signal(0);
  allQuickReplies = signal<QuickReply[]>([]);

  channelType = 'whatsapp';

  readonly filteredChats = computed(() => {
    const q = this.search().toLowerCase().trim();
    const typeFilter = this.selectedTypeFilter();
    const list = this.chats();
    return list.filter(c => {
      const title = (this.jidToTitle(c) || '').toLowerCase();
      const jid = (c.remote_jid || '').toLowerCase();
      const matchesText = !q || title.includes(q) || jid.includes(q);
      if (!matchesText) return false;
      if (!typeFilter) return true;
      const tmap = this.typeByJid();
      const t = tmap[c.remote_jid];
      if (typeof t === 'number') return t === typeFilter;
      return true;
    });
  });

  trackByJid = (_: number, c: any) => c.remote_jid;
  trackByMsg = (_: number, r: any) => this.recordKeyId(r);

  constructor() {
    this.stickers.set(this.emojiSvc.getAll());

    effect(() => {
      const inst = this.instanceName();
      const list = this.filteredChats();
      if (!inst || !list?.length) return;
      const cache = this.avatars();
      for (const c of list) {
        const jid = c.remote_jid;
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

    effect(() => {
      if (this.quickOpen() && !this.allQuickReplies().length) this.loadQuickReplies();
    }, { allowSignalWrites: true });

    effect(() => {
      const acc = this.selectedAccount();
      const list = this.chats();
      if (!acc || !list.length) return;
      const map = { ...this.typeByJid() };
      const missing = list.slice(0, 100).filter(c => !(c.remote_jid in map));
      if (!missing.length) return;
      for (const c of missing) {
        this.tagging.showCustomerType({
          channel_type: this.channelType,
          channel_account_id: Number((acc as any).id ?? 0),
          remote_id: c.remote_jid
        }).subscribe(r => {
          const current = this.typeByJid();
          this.typeByJid.set({ ...current, [c.remote_jid]: r.data ? r.data.id : null });
        });
      }
    }, { allowSignalWrites: true });
  }

  ngOnInit(): void {
    this.loadInstances();
    this.ctSvc.index({ is_active: true }).subscribe(r => this.customerTypes.set(r.data || []));
    this.loadQuickReplies();
  }

  @HostListener('document:click')
  onDocClick() {
    this.convMenuOpen.set(false);
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
    this.quickOpen.set(false);
    this.labelPickerOpen.set(false);
  }

  onScrollMessages() {
    const el = this.msgScroll?.nativeElement;
    const distance = el ? el.scrollHeight - el.scrollTop - el.clientHeight : 0;
    this.stickBottom.set(distance < 120);
  }

  toggleConvMenu(e: MouseEvent) {
    e.stopPropagation();
    this.convMenuOpen.set(!this.convMenuOpen());
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
    this.quickOpen.set(false);
    this.labelPickerOpen.set(false);
  }

  toggleAttach(e: MouseEvent) {
    e.stopPropagation();
    this.attachOpen.set(!this.attachOpen());
    this.convMenuOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
    this.quickOpen.set(false);
    this.labelPickerOpen.set(false);
  }

  toggleStickers(e: MouseEvent) {
    e.stopPropagation();
    this.stickerOpen.set(!this.stickerOpen());
    this.attachOpen.set(false);
    this.convMenuOpen.set(false);
    this.locationOpen.set(false);
    this.quickOpen.set(false);
    this.labelPickerOpen.set(false);
  }

  openLocationPanel(e: MouseEvent) {
    e.stopPropagation();
    this.locationOpen.set(true);
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    this.quickOpen.set(false);
    this.labelPickerOpen.set(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        this.locLat.set(pos.coords.latitude);
        this.locLng.set(pos.coords.longitude);
      });
    }
  }

  openLabelPicker(e: MouseEvent) {
    e.stopPropagation();
    this.labelPickerOpen.set(!this.labelPickerOpen());
    this.quickOpen.set(false);
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
  }

  loadInstances(): void {
    this.api.listAccounts().subscribe({
      next: res => {
        this.dlog('listAccounts response', res);
        const data = res.data || [];
        this.instances.set(data);
        const first = data[0]?.external_key || null;
        this.instanceName.set(first);
        if (first) this.loadChats();
      },
      error: err => {
        console.error('[ChatsPage] listAccounts error', err);
        this.instances.set([]);
        this.instanceName.set(null);
      }
    });
  }

  onChangeInstance(v: string) {
    this.dlog('onChangeInstance', v);
    this.instanceName.set(v || null);
    this.selectedChat.set(null);
    this.messages.set(null);
    this.avatars.set({});
    this.typeByJid.set({});
    this.allQuickReplies.set([]);
    if (v) {
      this.loadChats();
      this.loadQuickReplies();
    }
  }

  loadChats(): void {
    const inst = this.instanceName();
    if (!inst) return;
    this.dlog('loadChats for', inst);
    this.loadingChats.set(true);
    this.api.syncFindChats(inst, { page: 1, pageSize: 200, onlyWithMessages: true, per_page: 50, order: 'desc' }).subscribe({
      next: res => {
        this.dlog('syncFindChats + listDbConversations result', res);
        this.chats.set(res.data || []);
        this.loadingChats.set(false);
        if ((res.data || []).length) this.selectChat(res.data[0]);
      },
      error: err => {
        console.error('[ChatsPage] loadChats error', err);
        this.chats.set([]);
        this.loadingChats.set(false);
      }
    });
  }

  selectChat(c: any) {
    this.dlog('selectChat', c);
    this.selectedChat.set(c);
    this.page.set(1);
    this.stickBottom.set(true);
    this.justOpenedConv.set(true);
    this.failedMedia.set({});
    this.attUrlCache.clear();
    this.syncAndLoadMessages();
    this.convMenuOpen.set(false);
    this.clearPendingMedia();
    this.hydrateTagging();
  }

  hydrateTagging() {
    const acc = this.selectedAccount();
    const chat = this.selectedChat();
    if (!acc || !chat) return;
    const remoteId = chat.remote_jid;
    this.llSvc.index({ is_active: true }).subscribe(r => this.allLabels.set(r.data || []));
    this.tagging.showCustomerType({ channel_type: this.channelType, channel_account_id: Number((acc as any).id ?? 0), remote_id: remoteId }).subscribe(r => {
      this.selectedCustomerTypeId.set(r.data ? r.data.id : null);
    });
    this.tagging.getLabels({ channel_type: this.channelType, channel_account_id: Number((acc as any).id ?? 0), remote_id: remoteId }).subscribe(r => {
      this.contactLabels.set(r.data || []);
    });
  }

  changeCustomerType(id: string) {
    const acc = this.selectedAccount();
    const chat = this.selectedChat();
    if (!acc || !chat) return;
    const v = id ? parseFloat(id) : null;
    this.selectedCustomerTypeId.set(v as any);
    this.tagging.updateCustomerType({
      channel_type: this.channelType,
      channel_account_id: Number((acc as any).id ?? 0),
      remote_id: chat.remote_jid,
      customer_type_id: v as any
    }).subscribe(() => {
      const map = this.typeByJid();
      this.typeByJid.set({ ...map, [chat.remote_jid]: v });
    });
  }

  addLabels(ids: number[]) {
    const acc = this.selectedAccount();
    const chat = this.selectedChat();
    if (!acc || !chat || !ids.length) return;
    this.tagging.attachLabels({
      channel_type: this.channelType,
      channel_account_id: Number((acc as any).id ?? 0),
      remote_id: chat.remote_jid,
      label_ids: ids
    }).subscribe(() => {
      const current = new Set(this.contactLabels().map(l => l.id));
      const toAdd = this.allLabels().filter(l => ids.includes(l.id));
      const merged = [...this.contactLabels(), ...toAdd.filter(l => !current.has(l.id))];
      this.contactLabels.set(merged);
      this.labelPickerOpen.set(false);
      this.labelSearch.set('');
    });
  }

  removeLabel(id: number) {
    const acc = this.selectedAccount();
    const chat = this.selectedChat();
    if (!acc || !chat) return;
    this.tagging.detachLabel({
      channel_type: this.channelType,
      channel_account_id: Number((acc as any).id ?? 0),
      remote_id: chat.remote_jid,
      label_id: id
    }).subscribe(() => {
      this.contactLabels.set(this.contactLabels().filter(l => l.id !== id));
    });
  }

  filteredAvailableLabels(): LeadLabel[] {
    const q = this.labelSearch().toLowerCase().trim();
    const selected = new Set(this.contactLabels().map(l => l.id));
    const items = this.allLabels().filter(l => !selected.has(l.id));
    if (!q) return items;
    return items.filter(l => l.name.toLowerCase().includes(q));
  }

  onComposerInput(event: Event) {
    const el = event.target as HTMLTextAreaElement;
    const val = el.value;
    this.composing.set(val);
    const ctx = this.slashContext(el);
    this.dlog('onComposerInput', { value: val, ctx });
    if (!ctx) {
      this.quickOpen.set(false);
      return;
    }
    this.quickActive.set(0);
    this.quickOpen.set(true);
  }

  onComposerKeydown(e: KeyboardEvent) {
    if (this.quickOpen()) {
      if (e.key === 'Escape') {
        e.preventDefault();
        this.quickOpen.set(false);
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const total = this.allQuickReplies().length;
        const next = Math.min(this.quickActive() + 1, Math.max(total - 1, 0));
        this.quickActive.set(next);
        this.scrollActiveQuickIntoView(next);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = Math.max(this.quickActive() - 1, 0);
        this.quickActive.set(prev);
        this.scrollActiveQuickIntoView(prev);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        const list = this.allQuickReplies();
        const item = list[this.quickActive()];
        this.dlog('insert via keyboard', item);
        if (item) this.insertQuickReply(item, { keepMenuOpen: true });
        return;
      }
    }
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (this.canSend()) this.sendMessage();
      return;
    }
  }

  insertQuickReply(qr: QuickReply, opts: { keepMenuOpen?: boolean } = {}) {
    this.dlog('insertQuickReply', qr, opts);
    const el = this.composerRef?.nativeElement;
    const token = `/${(qr.shortcut || '').trim()}`;
    if (!el) {
      const cur = this.composing();
      const next = cur ? `${cur} ${token} ` : `${token} `;
      this.composing.set(next);
      if (!opts.keepMenuOpen) this.quickOpen.set(false);
      this.scrollToBottom(0, true);
      return;
    }
    const ctx = this.slashContext(el);
    const val = el.value;
    if (!ctx) {
      const pos = el.selectionStart ?? val.length;
      const before = val.slice(0, pos);
      const after = val.slice(pos);
      const newVal = `${before}${before && !before.endsWith(' ') ? ' ' : ''}${token} ${after}`;
      this.composing.set(newVal);
      el.value = newVal;
      const caret = (before + (before && !before.endsWith(' ') ? ' ' : '') + token + ' ').length;
      el.setSelectionRange(caret, caret);
    } else {
      const before = val.slice(0, ctx.slashIdx);
      const afterSel = val.slice(ctx.caretPos);
      const newVal = `${before}${token} ${afterSel}`;
      this.composing.set(newVal);
      el.value = newVal;
      const caret = (before + token + ' ').length;
      el.setSelectionRange(caret, caret);
    }
    if (opts.keepMenuOpen) {
      this.quickOpen.set(true);
      this.quickActive.set(0);
    } else {
      this.quickOpen.set(false);
    }
    this.scrollToBottom(0, true);
  }

  private slashContext(el: HTMLTextAreaElement): { slashIdx: number; caretPos: number } | null {
    const val = el.value;
    const pos = el.selectionStart ?? val.length;
    const before = val.slice(0, pos);
    const idx = before.lastIndexOf('/');
    if (idx === -1) return null;
    if (idx > 0 && /\S/.test(before[idx - 1])) return null;
    const afterSlash = before.slice(idx + 1);
    if (/\s/.test(afterSlash)) return null;
    return { slashIdx: idx, caretPos: pos };
  }

  private scrollActiveQuickIntoView(i: number) {
    const el = document.querySelector<HTMLElement>(`.qp-item[data-qindex="${i}"]`);
    if (el) el.scrollIntoView({ block: 'nearest' });
  }

  private loadQuickReplies() {
    const params: any = {};
    this.dlog('loadQuickReplies params', params);
    this.qrSvc.search(params).subscribe({
      next: r => {
        this.dlog('loadQuickReplies response', r);
        const list = r?.data ?? [];
        const sorted = [...list].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0) || a.title.localeCompare(b.title));
        this.allQuickReplies.set(sorted);
      },
      error: err => {
        console.error('[ChatsPage] loadQuickReplies error', err);
        this.allQuickReplies.set([]);
      }
    });
  }

  syncAndLoadMessages() {
    const inst = this.instanceName();
    const chat = this.selectedChat();
    if (!inst || !chat) return;
    const remoteJid = chat.remote_jid;
    this.loadingMessages.set(true);
    this.api.syncMessages(inst, remoteJid, this.page(), this.offset()).subscribe({
      next: () => this.loadMessages(chat.id),
      error: () => this.loadMessages(chat.id)
    });
  }

  scrollToBottom(wait = 0, force = false) {
    if (this.bottomTimer) clearTimeout(this.bottomTimer);
    this.bottomTimer = setTimeout(() => {
      const el = this.msgScroll?.nativeElement;
      if (!el) return;
      if (!force && !this.stickBottom()) return;
      el.scrollTop = el.scrollHeight;
      this.bottomTimer = null;
    }, wait);
  }

  loadMessages(conversationId: number) {
    this.api.listDbMessages(conversationId, { order: 'asc', per_page: 100, page: 1 }).subscribe({
      next: res => {
        this.messages.set(res);
        this.loadingMessages.set(false);
        this.scrollToBottom(0, this.justOpenedConv());
        this.justOpenedConv.set(false);
      },
      error: () => {
        this.messages.set({ meta: { total: 0, per_page: 100, current_page: 1, last_page: 1 }, data: [] });
        this.loadingMessages.set(false);
        this.scrollToBottom(0, this.justOpenedConv());
        this.justOpenedConv.set(false);
      }
    });
  }

  loadMore() {
    const chat = this.selectedChat();
    const current = this.messages();
    if (!chat || !current) return;
    if (current.meta.current_page >= current.meta.last_page) return;
    const nextPage = current.meta.current_page + 1;
    const el = this.msgScroll?.nativeElement;
    const prevH = el?.scrollHeight ?? 0;
    this.api.listDbMessages(chat.id, { order: 'asc', per_page: 100, page: nextPage }).subscribe({
      next: res => {
        const merged = [...(current.data || []), ...(res.data || [])];
        this.messages.set({ meta: res.meta, data: merged });
        setTimeout(() => {
          if (!el) return;
          const newH = el.scrollHeight;
          el.scrollTop = newH - prevH + el.scrollTop;
        }, 0);
      }
    });
  }

  sendMessage() {
    const inst = this.instanceName();
    const chat = this.selectedChat();
    if (!inst || !chat) return;
    const pending = this.pendingMedia();
    let text = this.composing().trim();
    if (!pending && !text) return;
    this.sending.set(true);
    if (pending) {
      const caption = text || this.defaultCaptionFor(pending);
      const form = new FormData();
      form.append('number', chat.remote_jid.replace('@s.whatsapp.net', '').replace(/\D/g, ''));
      form.append('mediatype', pending.kind);
      form.append('file', pending.file);
      form.append('fileName', pending.file.name);
      form.append('mimetype', pending.file.type || 'application/octet-stream');
      if (caption) form.append('caption', caption);
      this.api.sendMediaMultipart(inst, form).subscribe({
        next: () => this.afterSend(),
        error: () => this.sending.set(false)
      });
      return;
    }
    text = this.expandQuickShortcuts(text);
    this.api.sendText(inst, chat.remote_jid, text, false).subscribe({
      next: () => this.afterSend(),
      error: () => this.sending.set(false)
    });
  }

  private expandQuickShortcuts(text: string): string {
    const map = new Map<string, string>();
    for (const q of this.allQuickReplies()) {
      if (q.shortcut) map.set(q.shortcut.trim(), q.content || '');
    }
    const out = text.replace(/\/([a-zA-Z0-9_\-]+)\b/g, (_m, k) => map.get(String(k)) ?? `/${k}`);
    this.dlog('expandQuickShortcuts', { in: text, out });
    return out;
  }

  private defaultCaptionFor(p: { file: File; kind: MediaKind }): string {
    if (p.kind === 'document') return p.file.name || 'Documento';
    if (p.kind === 'image') return 'Imagen';
    if (p.kind === 'video') return 'Video';
    if (p.kind === 'audio') return 'Audio';
    return 'Archivo';
  }

  private afterSend() {
    this.composing.set('');
    this.clearPendingMedia();
    this.sending.set(false);
    this.stickBottom.set(true);
    this.quickOpen.set(false);
    this.syncAndLoadMessages();
  }

  handleFilePicked(event: Event, kind: MediaKind) {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files[0];
    if (!file) return;
    this.pendingMedia.set({ file, kind });
    if (this.previewUrl()) URL.revokeObjectURL(this.previewUrl()!);
    const previewable = kind === 'image' || kind === 'video' || kind === 'audio';
    this.previewUrl.set(previewable ? URL.createObjectURL(file) : null);
    this.attachOpen.set(false);
    input.value = '';
  }

  clearPendingMedia() {
    const url = this.previewUrl();
    if (url) URL.revokeObjectURL(url);
    this.previewUrl.set(null);
    this.pendingMedia.set(null);
  }

  sendLocation() {
    const inst = this.instanceName();
    const chat = this.selectedChat();
    const lat = this.locLat();
    const lng = this.locLng();
    if (!inst || !chat || lat === null || lng === null) return;
    this.sending.set(true);
    this.api.sendLocation(inst, chat.remote_jid, {
      name: this.locName().trim() || 'Ubicación',
      address: this.locAddress().trim(),
      latitude: lat,
      longitude: lng
    }).subscribe({
      next: () => {
        this.sending.set(false);
        this.locationOpen.set(false);
        this.locName.set('');
        this.locAddress.set('');
        this.stickBottom.set(true);
        this.syncAndLoadMessages();
      },
      error: () => this.sending.set(false)
    });
  }

  onLatInput(e: Event) {
    const v = (e.target as HTMLInputElement).value;
    const n = parseFloat(v);
    this.locLat.set(isNaN(n) ? null : n);
  }

  onLngInput(e: Event) {
    const v = (e.target as HTMLInputElement).value;
    const n = parseFloat(v);
    this.locLng.set(isNaN(n) ? null : n);
  }

  openDoc(att: any) {
    if (!att) return;
    const id = Number(att.id);
    const existing = this.attPublicUrl(att);
    if (existing) {
      this.openUrl(existing);
      return;
    }
    if (!id) return;
    this.api.retryAttachmentDownload(String(id)).subscribe({
      next: (r) => {
        const url = r?.public_url || r?.data?.public_url;
        if (url) {
          this.attUrlCache.set(id, url);
          this.patchAttachmentUrlInState(id, url);
          this.openUrl(url);
        }
      }
    });
  }

  private openUrl(url: string) {
    const w = window.open(url, '_blank', 'noopener,noreferrer');
    if (!w) {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  }

  private patchAttachmentUrlInState(attId: number, url: string) {
    const cur = this.messages();
    if (!cur?.data?.length) return;
    let changed = false;
    for (const m of cur.data) {
      if (Array.isArray(m.attachments)) {
        for (const a of m.attachments) {
          if (Number(a.id) === attId) {
            a.public_url = url;
            changed = true;
          }
        }
      }
    }
    if (changed) this.messages.set({ ...cur });
  }

  attPublicUrl(att: any): string | null {
    if (!att) return null;
    if (att.public_url) {
      if (att.id) this.attUrlCache.set(Number(att.id), String(att.public_url));
      return String(att.public_url);
    }
    if (att.id && this.attUrlCache.has(Number(att.id))) {
      return this.attUrlCache.get(Number(att.id))!;
    }
    if (att.storage_path) {
      const url = `${environments.apiBaseUrl}/storage/${att.storage_path}`;
      if (att.id) this.attUrlCache.set(Number(att.id), url);
      return url;
    }
    return null;
  }

  retryAttachment(attId: number) {
    this.api.retryAttachmentDownload(String(attId)).subscribe({
      next: (res) => {
        const url = res?.public_url || res?.data?.public_url;
        if (url) {
          this.attUrlCache.set(attId, url);
          this.patchAttachmentUrlInState(attId, url);
          this.scrollToBottom(50);
        }
      }
    });
  }

  mediaKey(att: any): string {
    return `att_${att?.id ?? ''}`;
  }

  onMediaError(att: any) {
    const k = this.mediaKey(att);
    this.failedMedia.update(m => ({ ...m, [k]: true }));
  }

  isMediaFailed(att: any): boolean {
    const k = this.mediaKey(att);
    return !!this.failedMedia()[k];
  }

  jidToTitle(c: any): string {
    const num = c.remote_jid?.replace('@s.whatsapp.net', '').replace(/[^0-9]/g, '') || '';
    return `+${num}`;
  }

  recordKeyId(r: any): string {
    if (r?.provider_message_id) return String(r.provider_message_id);
    if (r?.id) return String(r.id);
    let k = this.keyMemo.get(r);
    if (!k) {
      k = `tmp_${this.keySeq++}`;
      this.keyMemo.set(r, k);
    }
    return k;
  }

  isFromMe(r: any): boolean {
    return !!r?.from_me;
  }

  recordText(r: any): string {
    if (r?.type === 'text' && r?.text) return r.text;
    if (r?.type !== 'text' && r?.text) return r.text;
    return '';
  }

  recordTime(r: any): string {
    const ts = r?.timestamp_at ? Date.parse(r.timestamp_at) : Date.now();
    return new Date(ts).toLocaleString();
  }

  firstAttachment(r: any): any | null {
    return Array.isArray(r?.attachments) && r.attachments.length ? r.attachments[0] : null;
  }

  isImage(r: any): boolean {
    const att = this.firstAttachment(r);
    return r?.type === 'image' || (att?.mimetype || '').startsWith('image/');
  }

  isVideo(r: any): boolean {
    const att = this.firstAttachment(r);
    return r?.type === 'video' || (att?.mimetype || '').startsWith('video/');
  }

  isAudio(r: any): boolean {
    const att = this.firstAttachment(r);
    return r?.type === 'audio' || (att?.mimetype || '').startsWith('audio/');
  }

  isDocument(r: any): boolean {
    const att = this.firstAttachment(r);
    if (!att) return false;
    const mt = att.mimetype || '';
    return r?.type === 'document' || (!mt.startsWith('image/') && !mt.startsWith('video/') && !mt.startsWith('audio/'));
  }

  getAvatar(c: any): string | null {
    const v = this.avatars()[c.remote_jid];
    return v || null;
  }

  clearTypeFilter() {
    this.selectedTypeFilter.set(null);
  }
}
