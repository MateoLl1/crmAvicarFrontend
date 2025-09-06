import { Component, OnInit, signal, inject, computed, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs/operators';
import { switchMap } from 'rxjs';
import { Company } from '../../../core/interfaces/company.interfaces';
import { CompanyService } from '../../services/company.service';

@Component({
  selector: 'workspace-company',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.css'],
})
export class CompanyComponent implements OnInit {
  private readonly companyService = inject(CompanyService);
  private readonly destroyRef = inject(DestroyRef);

  company      = signal<Company | null>(null);
  loading      = signal(true);
  editing      = signal(false);
  selectedLogo = signal<File | null>(null);
  editable     = signal<Partial<Company>>({});

  readonly title = computed(() => this.company()?.name ?? 'Empresa');

  ngOnInit(): void {
    this.loadCompany();
  }

  loadCompany(): void {
    this.loading.set(true);

    this.companyService.getCompany()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (res) => this.company.set(res),
        error: () => this.company.set(null),
      });
  }

  toggleEdit(): void {
    if (!this.editing()) {
      const base = this.company();
      this.editable.set(base ? { ...base } : {});
      this.selectedLogo.set(null);
    } else {
      this.editable.set({});
      this.selectedLogo.set(null);
    }
    this.editing.update(v => !v);
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement)?.files?.[0] ?? null;
    this.selectedLogo.set(file);
  }

  saveCompany(): void {
    const id = this.company()?.id;
    if (!id) return;

    const payload = this.editable();
    const file = this.selectedLogo() ?? undefined;

    this.loading.set(true);

    this.companyService.updateCompany(id, payload, file)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        switchMap(() => this.companyService.getCompany()),
        finalize(() => this.loading.set(false))
      )
      .subscribe({
        next: (res) => {
          this.company.set(res);
          this.editing.set(false);
        },
        error: () => { /* silencioso */ },
      });
  }
}
