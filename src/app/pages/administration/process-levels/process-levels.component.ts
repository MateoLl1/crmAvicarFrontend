import { Component, OnInit, signal } from '@angular/core';
import { ProcessLevelModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProcessLevelService } from '../../../services/process-level.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-process-levels',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './process-levels.component.html',
  styleUrl: './process-levels.component.css'
})
export class ProcessLevelsComponent implements OnInit {
  processLevels: ProcessLevelModel[] = [];
  selectedProcessLevel: ProcessLevelModel | null = null;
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

  formProcessLevel = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private processLevelService: ProcessLevelService) {}

  ngOnInit() {
    this.getProcessLevels();
  }

  onSubmit(processLevel: ProcessLevelModel) {
    if (this.selectedProcessLevel?.id) {
      this.updateProcessLevel(this.selectedProcessLevel.id, processLevel);
    } else {
      this.createProcessLevel(processLevel);
    }
  }

  getProcessLevels(page: number = 1): void {
    this.processLevelService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.processLevels = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createProcessLevel(processLevel: ProcessLevelModel): void {
    this.processLevelService.store(processLevel).subscribe({
      next: (response) => {
        this.processLevels.unshift(response);
        this.getProcessLevels();
        this.formProcessLevel().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateProcessLevel(id: number, processLevel: ProcessLevelModel): void {
    this.processLevelService.update(id, processLevel).subscribe({
      next: () => {
        this.getProcessLevels();
      },
      error: err => console.log(err)
    });
  }

  deleteProcessLevel(id: number): void {
    this.processLevelService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formProcessLevel().reset();
        this.getProcessLevels();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.processLevelService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Process Level.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.processLevelService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Process Level.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.processLevelService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formProcessLevel().reset();
        this.getProcessLevels();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(processLevel: ProcessLevelModel) {
    if (this.selectedProcessLevel?.id === processLevel.id) {
      this.selectedProcessLevel = null;
    } else {
      this.selectedProcessLevel = processLevel;
    }
    this.showForm = false;
    this.formProcessLevel().reset();
  }

  selectProcessLevel(processLevel: ProcessLevelModel): void {
    if (!processLevel) return;
    this.showForm = true;
    this.formProcessLevel().patchValue({
      name: processLevel.name
    });
  }

  newProcessLevel() {
    this.selectedProcessLevel = null;
    this.showForm = true;
    this.formProcessLevel().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getProcessLevels(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getProcessLevels(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getProcessLevels(1);
  }

  cancelForm(): void {
    this.formProcessLevel().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getProcessLevels(1);
  }
}
