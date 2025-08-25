import { Component, OnInit, signal } from '@angular/core';
import { DepartureModel} from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { DepartureService } from '../../../services/departure.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-departures',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './departures.component.html',
  styleUrl: './departures.component.css'
})
export class DeparturesComponent implements OnInit {
  departures: DepartureModel[] = []
  selectedDeparture: DepartureModel | null = null;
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

  formDeparture = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  )

  constructor(private departureService: DepartureService) {
  }
  ngOnInit() {
    this.getDeparture()
  }

  onSubmit(departure: DepartureModel){
    if (this.selectedDeparture?.id) {
      this.updateDeparture(this.selectedDeparture.id, departure);
    } else {
      this.createDeparture(departure);
    }
  }

  getDeparture(page: number = 1): void {
    this.departureService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.departures = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createDeparture(departure: DepartureModel): void {
    this.departureService.store(departure).subscribe({
      next: (response) => {
        this.departures.unshift(response);
        this.getDeparture();
        this.formDeparture().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }


  updateDeparture(id: number, departure: DepartureModel): void {
    this.departureService.update(id, departure).subscribe({
      next: data => {
        this.getDeparture();
      },
      error: err => console.log(err)
    });
  }

  deleteDeparture(id: number): void {
    this.departureService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formDeparture().reset();
        this.getDeparture();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.departureService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Departures.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.departureService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Departures.pdf'); // igual para PDF
    });
  }

  toggleState(id: number):void{
    this.departureService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formDeparture().reset();
        this.getDeparture();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(departure: DepartureModel) {
    if (this.selectedDeparture?.id === departure.id) {
      this.selectedDeparture = null;
    } else {
      this.selectedDeparture = departure;
    }
    this.showForm = false;
    this.formDeparture().reset();
  }

  selectDeparture(departure: DepartureModel): void {
    if (!departure) return;
    this.showForm = true;
    this.formDeparture().patchValue({
      name: departure.name
    });
  }

  newDeparture() {
    this.selectedDeparture = null;
    this.showForm = true;
    this.formDeparture().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getDeparture(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getDeparture(this.currentPage + 1);
    }
  }
  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getDeparture(1);
  }

  cancelForm(): void {
    this.formDeparture().reset();
    this.showForm = false;
  }
  onSearch(): void {
    this.getDeparture(1);
  }
}
