import { Component, OnInit, signal } from '@angular/core';
import {LeadModel, OpportunityModel, SaleFunnelModel} from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LeadService } from '../../../services/lead.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { saveAs } from 'file-saver';
import {SaleFunnelService} from '../../../services/sale-funnel.service';

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.css'
})
export class LeadsComponent implements OnInit {
  opportunities: OpportunityModel[] = [];
  selectedLead: LeadModel | null = null;
  showForm: boolean = false;
  currentPage = 1;
  lastPage = 1;
  perPage = 20;
  total = 0;
  totalAll = 0;

  sortBy: string = 'id';
  sortOrder: string = 'desc';
  searchTerm: string = '';
  state: string = '1';
  alertMessage: string = '';

  formLead = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      phone: new FormControl('', [Validators.required]),
      custom_field: new FormControl('')
    })
  );

  constructor(private leadService: LeadService,
              private saleFunnelService: SaleFunnelService
  )
  {}

  ngOnInit() {
    this.getLeads(1);
  }

  onSubmit(lead: LeadModel) {
    if (this.selectedLead?.id) {
      this.updateLead(this.selectedLead.id, lead);
    }
    // else {
    //   this.createLead(lead);
    // }
  }

  getLeads(page: number = 1): void {
    const funnelId = 1;

    this.saleFunnelService.opportunitiesByFunnel(funnelId, page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state ).subscribe({
      next: response => {

        this.opportunities = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
        console.log(this.opportunities)

      },
      error: err => console.log(err)
    });
  }

  // createLead(lead: LeadModel): void {
  //   this.leadService.store(lead).subscribe({
  //     next: (response) => {
  //       this.leads.unshift(response);
  //       this.getLeads();
  //       this.formLead().reset();
  //     },
  //     error: err => this.alertMessage = 'Error al crear el registro'
  //   });
  // }

  updateLead(id: number, lead: LeadModel): void {
    this.leadService.update(id, lead).subscribe({
      next: () => {
        this.getLeads(1);
      },
      error: err => console.log(err)
    });
  }

  deleteLead(id: number): void {
    this.leadService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formLead().reset();
        this.getLeads(1);
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.leadService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Leads.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.leadService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Leads.pdf');
    });
  }

  toggleState(id: number): void {
    this.leadService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formLead().reset();
        this.getLeads(1);
      },
      error: err => console.log(err)
    });
  }

  selectOnly(lead: LeadModel) {
    if (!lead) return;
    if (this.selectedLead?.id === lead.id) {
      this.selectedLead = null;
    } else {
      this.selectedLead = lead;
    }
    this.showForm = false;
    this.formLead().reset();
  }

  selectLead(lead: LeadModel): void {
    if (!lead) return;
    this.showForm = true;
    this.formLead().patchValue({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      custom_field: lead.custom_field
    });
  }

  newLead() {
    this.selectedLead = null;
    this.showForm = true;
    this.formLead().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getLeads(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getLeads(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getLeads(1);
  }

  cancelForm(): void {
    this.formLead().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getLeads(1);
  }
}
