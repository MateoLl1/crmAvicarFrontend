import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';

type LeadSource =
  | 'whatsapp' | 'instagram' | 'tiktok' | 'telegram'
  | 'facebook' | 'viber' | 'wechat' | 'webforms' | 'webchat';

@Component({
  selector: 'app-source-picker-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './source-picker-dialog.component.html',
  styleUrl: './source-picker-dialog.component.css'
})
export class SourcePickerDialogComponent {
  private readonly ref = inject(MatDialogRef<SourcePickerDialogComponent, { type: LeadSource } | undefined>);

  cards: { id: LeadSource; title: string; from: string; to: string; }[] = [
    { id:'whatsapp',  title:'WhatsApp',          from:'#10b981', to:'#065f46' },
    { id:'instagram', title:'Instagram',         from:'#f97316', to:'#7c3aed' },
    { id:'tiktok',    title:'TikTok',            from:'#0ea5e9', to:'#0f172a' },
    { id:'telegram',  title:'Telegram',          from:'#38bdf8', to:'#0ea5e9' },
    { id:'facebook',  title:'Facebook',          from:'#3b82f6', to:'#1d4ed8' },
    { id:'viber',     title:'Viber',             from:'#8b5cf6', to:'#6d28d9' },
    { id:'wechat',    title:'WeChat',            from:'#22c55e', to:'#15803d' },
    { id:'webforms',  title:'Formularios web',   from:'#14b8a6', to:'#0f766e' },
    { id:'webchat',   title:'Botón de chat web', from:'#60a5fa', to:'#1e3a8a' },
  ];

  choose(id: LeadSource) {
    this.ref.close({ type: id });
  }

  close() { this.ref.close(); }
}
