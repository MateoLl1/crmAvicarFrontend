import { Component, OnInit, ViewChild, ElementRef, inject, signal, computed, effect, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { WhatsappApiService } from '../../../core/services/Whatsapp/whatsapp-api.service';
import { WaAccount } from '../../../core/interfaces/whatsapp.interfaces';
import { environments } from '../../../../environments/environment';
import { EmojiService } from '../../../core/services/Whatsapp/emoji.service';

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

  // === DEBUG ===
  private readonly DEBUG = false;
  private dlog = (...a: any[]) => { if (this.DEBUG) console.log('[ChatsPage]', ...a); };

  @ViewChild('docInput') docInput!: ElementRef<HTMLInputElement>;
  @ViewChild('imgInput') imgInput!: ElementRef<HTMLInputElement>;
  @ViewChild('vidInput') vidInput!: ElementRef<HTMLInputElement>;
  @ViewChild('audInput') audInput!: ElementRef<HTMLInputElement>;
  @ViewChild('msgScroll') msgScroll!: ElementRef<HTMLElement>;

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

  // Autoscroll control
  stickBottom = signal(true);
  justOpenedConv = signal(false);

  // Adjuntos que fallan
  failedMedia = signal<Record<string, boolean>>({});

  // Cache local id -> url para evitar reevaluaciones/relayouts
  private attUrlCache = new Map<number, string>();

  // trackBy estable (evita recrear nodos y recargar medios)
  private keyMemo = new WeakMap<any, string>();
  private keySeq = 1;

  private bottomTimer: any = null;

  readonly canSend = computed(() => !!this.composing().trim() || !!this.pendingMedia());

  readonly filteredChats = computed(() => {
    const q = this.search().toLowerCase().trim();
    const list = this.chats();
    if (!q) return list;
    return list.filter(c =>
      (this.jidToTitle(c) || '').toLowerCase().includes(q) ||
      (c.remote_jid || '').toLowerCase().includes(q)
    );
  });

  // === trackBy ESTABLE ===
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
  }

  ngOnInit(): void {
    this.loadInstances();
  }

  @HostListener('document:click')
  onDocClick() {
    this.convMenuOpen.set(false);
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
  }

  onScrollMessages() {
    const el = this.msgScroll?.nativeElement;
    if (!el) return;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    this.stickBottom.set(distance < 120);
  }

  toggleConvMenu(e: MouseEvent) {
    e.stopPropagation();
    this.convMenuOpen.set(!this.convMenuOpen());
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
  }

  toggleAttach(e: MouseEvent) {
    e.stopPropagation();
    this.attachOpen.set(!this.attachOpen());
    this.convMenuOpen.set(false);
    this.stickerOpen.set(false);
    this.locationOpen.set(false);
  }

  toggleStickers(e: MouseEvent) {
    e.stopPropagation();
    this.stickerOpen.set(!this.stickerOpen());
    this.attachOpen.set(false);
    this.convMenuOpen.set(false);
    this.locationOpen.set(false);
  }

  openLocationPanel(e: MouseEvent) {
    e.stopPropagation();
    this.locationOpen.set(true);
    this.attachOpen.set(false);
    this.stickerOpen.set(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(pos => {
        this.locLat.set(pos.coords.latitude);
        this.locLng.set(pos.coords.longitude);
      });
    }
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
    // sincroniza y luego lee de DB
    this.api.syncFindChats(inst, { page: 1, pageSize: 200, onlyWithMessages: true, per_page: 50, order: 'desc' }).subscribe({
      next: res => {
        this.chats.set(res.data || []);
        this.loadingChats.set(false);
        if ((res.data || []).length) this.selectChat(res.data[0]);
      },
      error: () => {
        this.chats.set([]);
        this.loadingChats.set(false);
      }
    });
  }

  selectChat(c: any) {
    this.selectedChat.set(c);
    this.page.set(1);
    this.stickBottom.set(true);
    this.justOpenedConv.set(true);     // solo al abrir
    this.failedMedia.set({});
    this.attUrlCache.clear();
    this.syncAndLoadMessages();
    this.convMenuOpen.set(false);
    this.clearPendingMedia();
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

  // >>>> AHORA PÚBLICO (antes private) <<<<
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
        // solo al abrir por primera vez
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
    const text = this.composing().trim();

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

    this.api.sendText(inst, chat.remote_jid, text, false).subscribe({
      next: () => this.afterSend(),
      error: () => this.sending.set(false)
    });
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

  // --- DESCARGA/ABRIR DOCS ---
  openDoc(att: any) {
    if (!att) return;
    const id = Number(att.id);
    const existing = this.attPublicUrl(att);
    if (existing) {
      this.openUrl(existing);
      return;
    }
    if (!id) return;

    // intenta re-descargar y abrir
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

  // Actualiza el attachment en el estado actual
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

  // Único lugar que construye/recupera URLs de adjuntos (con cache local)
  attPublicUrl(att: any): string | null {
    if (!att) return null;

    // 1) si viene public_url, usarlo y cachear
    if (att.public_url) {
      if (att.id) this.attUrlCache.set(Number(att.id), String(att.public_url));
      return String(att.public_url);
    }

    // 2) si ya lo cacheamos por id
    if (att.id && this.attUrlCache.has(Number(att.id))) {
      return this.attUrlCache.get(Number(att.id))!;
    }

    // 3) si hay storage_path, construir y cachear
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

  // === trackBy estable para mensajes ===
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
}
