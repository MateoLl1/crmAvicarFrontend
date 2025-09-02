import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip'; // 👈 IMPORTANTE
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
    MatTooltipModule, // 👈 AÑADIDO
  ],
  templateUrl: './company.component.html',
  styleUrls: ['./company.component.css'],
})
export class CompanyComponent implements OnInit {
  company = signal<Company | null>(null);
  editableCompany: Company = {
    id: 0,
    name: '',
    identification: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    logo: '',
    urlbase: '',
    state: '',
    created_at: '',
    updated_at: '',
    delete_at: false,
  };

  loading = signal(false);
  editing = signal(false);

  constructor(private companyService: CompanyService) {}

  ngOnInit(): void {
    this.loadCompany();
  }

  loadCompany(): void {
    this.loading.set(true);
    this.companyService.getCompany().subscribe({
      next: (res) => {
        this.company.set(res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('❌ Error cargando compañía', err);
        this.loading.set(false);
      },
    });
  }

  toggleEdit(): void {
    if (!this.editing()) {
      // copiamos la empresa actual al editable (clonando)
      this.editableCompany = { ...(this.company() as Company) };
    }
    this.editing.set(!this.editing());
  }

  saveCompany(): void {
    if (!this.editableCompany.id) return;

    this.companyService
      .updateCompany(this.editableCompany.id, this.editableCompany)
      .subscribe({
        next: () => {
          this.loadCompany(); // 👈 recarga desde backend
          this.editing.set(false);
        },
        error: (err) => console.error('❌ Error actualizando compañía', err),
      });
  }
}
