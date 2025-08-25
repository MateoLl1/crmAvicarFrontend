import { Component, OnInit, signal } from '@angular/core';
import { TicketModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TicketService } from '../../../services/ticket.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './tickets.component.html',
  styleUrl: './tickets.component.css'
})
export class TicketsComponent implements OnInit {
  tickets: TicketModel[] = [];
  selectedTicket: TicketModel | null = null;
  showForm: boolean = false;
  currentPage = 1;
  lastPage = 1;
  perPage = 10;
  total = 0;
  totalAll = 0;

  sortBy: string = 'id';
  sortOrder: string = 'desc';
  searchTerm: string = '';
  state: string = '1';
  alertMessage: string = '';

  formTicket = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private ticketService: TicketService) {}

  ngOnInit() {
    this.getTickets();
  }

  onSubmit(ticket: TicketModel) {
    if (this.selectedTicket?.id) {
      this.updateTicket(this.selectedTicket.id, ticket);
    } else {
      this.createTicket(ticket);
    }
  }

  getTickets(page: number = 1): void {
    this.ticketService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.tickets = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createTicket(ticket: TicketModel): void {
    this.ticketService.store(ticket).subscribe({
      next: (response) => {
        this.tickets.unshift(response);
        this.getTickets();
        this.formTicket().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateTicket(id: number, ticket: TicketModel): void {
    this.ticketService.update(id, ticket).subscribe({
      next: () => {
        this.getTickets();
      },
      error: err => console.log(err)
    });
  }

  deleteTicket(id: number): void {
    this.ticketService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formTicket().reset();
        this.getTickets();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.ticketService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Tickets.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.ticketService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Tickets.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.ticketService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formTicket().reset();
        this.getTickets();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(ticket: TicketModel) {
    if (this.selectedTicket?.id === ticket.id) {
      this.selectedTicket = null;
    } else {
      this.selectedTicket = ticket;
    }
    this.showForm = false;
    this.formTicket().reset();
  }

  selectTicket(ticket: TicketModel): void {
    if (!ticket) return;
    this.showForm = true;
    this.formTicket().patchValue({
      name: ticket.name
    });
  }

  newTicket() {
    this.selectedTicket = null;
    this.showForm = true;
    this.formTicket().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getTickets(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getTickets(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getTickets(1);
  }

  cancelForm(): void {
    this.formTicket().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getTickets(1);
  }
}
