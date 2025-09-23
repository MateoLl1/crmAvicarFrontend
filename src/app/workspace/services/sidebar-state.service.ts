import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'sv.sidebarCollapsed';

@Injectable({ providedIn: 'root' })
export class SidebarStateService {
  private readonly _collapsed = signal<boolean>(this.loadInitial());
  readonly collapsed = this._collapsed.asReadonly();

  toggle(): void { this.set(!this._collapsed()); }
  collapse(): void { this.set(true); }
  expand(): void { this.set(false); }
  set(value: boolean): void {
    this._collapsed.set(value);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch {}
  }

  private loadInitial(): boolean {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) === true : false;
    } catch { return false; }
  }
}
