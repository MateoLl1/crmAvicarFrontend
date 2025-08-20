import { Component, OnInit, signal } from '@angular/core';
import { TypeProcessModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TypeProcessService } from '../../../services/type-process.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-type-processes',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './type-processes.component.html',
  styleUrl: './type-processes.component.css'
})
export class TypeProcessesComponent implements OnInit {
  typeProcesses: TypeProcessModel[] = [];
  selectedTypeProcess: TypeProcessModel | null = null;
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

  formTypeProcess = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private typeProcessService: TypeProcessService) {}

  ngOnInit() {
    this.getTypeProcesses();
  }

  onSubmit(typeProcess: TypeProcessModel) {
    if (this.selectedTypeProcess?.id) {
      this.updateTypeProcess(this.selectedTypeProcess.id, typeProcess);
    } else {
      this.createTypeProcess(typeProcess);
    }
  }

  getTypeProcesses(page: number = 1): void {
    this.typeProcessService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.typeProcesses = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createTypeProcess(typeProcess: TypeProcessModel): void {
    this.typeProcessService.store(typeProcess).subscribe({
      next: (response) => {
        this.typeProcesses.unshift(response);
        this.getTypeProcesses();
        this.formTypeProcess().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateTypeProcess(id: number, typeProcess: TypeProcessModel): void {
    this.typeProcessService.update(id, typeProcess).subscribe({
      next: () => {
        this.getTypeProcesses();
      },
      error: err => console.log(err)
    });
  }

  deleteTypeProcess(id: number): void {
    this.typeProcessService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formTypeProcess().reset();
        this.getTypeProcesses();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.typeProcessService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Type Process.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.typeProcessService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Type Process.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.typeProcessService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formTypeProcess().reset();
        this.getTypeProcesses();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(typeProcess: TypeProcessModel) {
    if (this.selectedTypeProcess?.id === typeProcess.id) {
      this.selectedTypeProcess = null;
    } else {
      this.selectedTypeProcess = typeProcess;
    }
    this.showForm = false;
    this.formTypeProcess().reset();
  }

  selectTypeProcess(typeProcess: TypeProcessModel): void {
    if (!typeProcess) return;
    this.showForm = true;
    this.formTypeProcess().patchValue({
      name: typeProcess.name
    });
  }

  newTypeProcess() {
    this.selectedTypeProcess = null;
    this.showForm = true;
    this.formTypeProcess().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getTypeProcesses(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getTypeProcesses(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getTypeProcesses(1);
  }

  cancelForm(): void {
    this.formTypeProcess().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getTypeProcesses(1);
  }
}
