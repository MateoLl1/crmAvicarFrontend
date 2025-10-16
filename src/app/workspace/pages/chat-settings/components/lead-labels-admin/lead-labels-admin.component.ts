import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { LeadLabelsService } from '../../../../../core/services/chat/lead-labels.service';
import { LeadLabel } from '../../../../../core/interfaces/chat-metadata.interfaces';

@Component({
  selector: 'app-lead-labels-admin',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './lead-labels-admin.component.html',
  styleUrls: ['./lead-labels-admin.component.css']
})
export class LeadLabelsAdminComponent implements OnInit {
  private svc = inject(LeadLabelsService);

  rows = signal<LeadLabel[]>([]);
  loading = signal(false);

  formName = signal('');
  formColor = signal('');
  formOrder = signal<number | null>(0);
  formActive = signal(true);

  editRowId = signal<number | null>(null);
  editName = signal('');
  editColor = signal('');
  editOrder = signal<number | null>(0);
  editActive = signal(true);

  ngOnInit(): void { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.index({ is_active: undefined as any }).subscribe({
      next: r => { this.rows.set(r.data || []); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  onFormOrder(e: Event) {
    const n = parseFloat((e.target as HTMLInputElement).value);
    this.formOrder.set(isNaN(n) ? 0 : n);
  }

  onEditOrder(e: Event) {
    const n = parseFloat((e.target as HTMLInputElement).value);
    this.editOrder.set(isNaN(n) ? 0 : n);
  }

  create() {
    const payload = {
      name: this.formName().trim(),
      color: this.formColor().trim() || null,
      sort_order: this.formOrder() ?? 0,
      is_active: this.formActive()
    };
    if (!payload.name) return;
    this.svc.store(payload as any).subscribe({ next: () => { this.resetForm(); this.load(); } });
  }

  startEdit(r: LeadLabel) {
    this.editRowId.set(r.id);
    this.editName.set(r.name);
    this.editColor.set(r.color || '');
    this.editOrder.set(r.sort_order ?? 0);
    this.editActive.set(!!r.is_active);
  }

  cancelEdit() { this.editRowId.set(null); }

  saveEdit(id: number) {
    const payload: Partial<LeadLabel> = {
      name: this.editName().trim() || undefined,
      color: this.editColor().trim() || null,
      sort_order: this.editOrder() ?? 0,
      is_active: this.editActive()
    };
    this.svc.update(id, payload).subscribe({ next: () => { this.editRowId.set(null); this.load(); } });
  }

  remove(id: number) { this.svc.destroy(id).subscribe({ next: () => this.load() }); }

  resetForm() {
    this.formName.set('');
    this.formColor.set('');
    this.formOrder.set(0);
    this.formActive.set(true);
  }
}
