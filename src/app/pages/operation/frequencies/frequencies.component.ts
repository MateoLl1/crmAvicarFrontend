import { Component, OnInit, signal } from '@angular/core';
import { FrequencyModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FrequencyService } from '../../../services/frequency.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-frequencies',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './frequencies.component.html',
  styleUrl: './frequencies.component.css'
})
export class FrequenciesComponent implements OnInit {
  frequencies: FrequencyModel[] = []
  selectedFrequency: FrequencyModel | null = null;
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

  formFrequency = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  )

  constructor(private frequencyService: FrequencyService) {}

  ngOnInit() {
    this.getFrequencies()
  }

  onSubmit(frequency: FrequencyModel) {
    if (this.selectedFrequency?.id) {
      this.updateFrequency(this.selectedFrequency.id, frequency);
    } else {
      this.createFrequency(frequency);
    }
  }

  getFrequencies(page: number = 1): void {
    this.frequencyService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.frequencies = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createFrequency(frequency: FrequencyModel): void {
    this.frequencyService.store(frequency).subscribe({
      next: (response) => {
        this.frequencies.unshift(response);
        this.getFrequencies();
        this.formFrequency().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateFrequency(id: number, frequency: FrequencyModel): void {
    this.frequencyService.update(id, frequency).subscribe({
      next: () => {
        this.getFrequencies();
      },
      error: err => console.log(err)
    });
  }

  deleteFrequency(id: number): void {
    this.frequencyService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formFrequency().reset();
        this.getFrequencies();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.frequencyService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Frequency.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.frequencyService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Frequency.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.frequencyService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formFrequency().reset();
        this.getFrequencies();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(frequency: FrequencyModel) {
    if (this.selectedFrequency?.id === frequency.id) {
      this.selectedFrequency = null;
    } else {
      this.selectedFrequency = frequency;
    }
    this.showForm = false;
    this.formFrequency().reset();
  }

  selectFrequency(frequency: FrequencyModel): void {
    if (!frequency) return;
    this.showForm = true;
    this.formFrequency().patchValue({
      name: frequency.name
    });
  }

  newFrequency() {
    this.selectedFrequency = null;
    this.showForm = true;
    this.formFrequency().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getFrequencies(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getFrequencies(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getFrequencies(1);
  }

  cancelForm(): void {
    this.formFrequency().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getFrequencies(1);
  }
}
