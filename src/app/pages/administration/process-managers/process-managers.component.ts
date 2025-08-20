import { Component, OnInit, signal } from '@angular/core';
import { ProcessManagerModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ProcessManagerService } from '../../../services/process-manager.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-process-managers',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './process-managers.component.html',
  styleUrl: './process-managers.component.css'
})
export class ProcessManagersComponent implements OnInit {
  processManagers: ProcessManagerModel[] = [];
  selectedProcessManager: ProcessManagerModel | null = null;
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

  formProcessManager = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private processManagerService: ProcessManagerService) {}

  ngOnInit() {
    this.getProcessManagers();
  }

  onSubmit(processManager: ProcessManagerModel) {
    if (this.selectedProcessManager?.id) {
      this.updateProcessManager(this.selectedProcessManager.id, processManager);
    } else {
      this.createProcessManager(processManager);
    }
  }

  getProcessManagers(page: number = 1): void {
    this.processManagerService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.processManagers = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createProcessManager(processManager: ProcessManagerModel): void {
    this.processManagerService.store(processManager).subscribe({
      next: (response) => {
        this.processManagers.unshift(response);
        this.getProcessManagers();
        this.formProcessManager().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateProcessManager(id: number, processManager: ProcessManagerModel): void {
    this.processManagerService.update(id, processManager).subscribe({
      next: () => {
        this.getProcessManagers();
      },
      error: err => console.log(err)
    });
  }

  deleteProcessManager(id: number): void {
    this.processManagerService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formProcessManager().reset();
        this.getProcessManagers();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.processManagerService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Process Manager.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.processManagerService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Process Manager.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.processManagerService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formProcessManager().reset();
        this.getProcessManagers();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(processManager: ProcessManagerModel) {
    if (this.selectedProcessManager?.id === processManager.id) {
      this.selectedProcessManager = null;
    } else {
      this.selectedProcessManager = processManager;
    }
    this.showForm = false;
    this.formProcessManager().reset();
  }

  selectProcessManager(processManager: ProcessManagerModel): void {
    if (!processManager) return;
    this.showForm = true;
    this.formProcessManager().patchValue({
      name: processManager.name
    });
  }

  newProcessManager() {
    this.selectedProcessManager = null;
    this.showForm = true;
    this.formProcessManager().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getProcessManagers(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getProcessManagers(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getProcessManagers(1);
  }

  cancelForm(): void {
    this.formProcessManager().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getProcessManagers(1);
  }
}
