import { Component, OnInit, signal } from '@angular/core';
import { IdTypeModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IdTypeService } from '../../../services/id-type.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-id-types',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './id-types.component.html',
  styleUrl: './id-types.component.css'
})
export class IdTypesComponent implements OnInit {
  idTypes: IdTypeModel[] = [];
  selectedIdType: IdTypeModel | null = null;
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

  formIdType = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private idTypeService: IdTypeService) {}

  ngOnInit() {
    this.getIdTypes();
  }

  onSubmit(idType: IdTypeModel) {
    if (this.selectedIdType?.id) {
      this.updateIdType(this.selectedIdType.id, idType);
    } else {
      this.createIdType(idType);
    }
  }

  getIdTypes(page: number = 1): void {
    this.idTypeService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.idTypes = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createIdType(idType: IdTypeModel): void {
    this.idTypeService.store(idType).subscribe({
      next: (response) => {
        this.idTypes.unshift(response);
        this.getIdTypes();
        this.formIdType().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateIdType(id: number, idType: IdTypeModel): void {
    this.idTypeService.update(id, idType).subscribe({
      next: () => {
        this.getIdTypes();
      },
      error: err => console.log(err)
    });
  }

  deleteIdType(id: number): void {
    this.idTypeService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formIdType().reset();
        this.getIdTypes();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.idTypeService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Id Types.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.idTypeService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Id Types.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.idTypeService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formIdType().reset();
        this.getIdTypes();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(idType: IdTypeModel) {
    if (this.selectedIdType?.id === idType.id) {
      this.selectedIdType = null;
    } else {
      this.selectedIdType = idType;
    }
    this.showForm = false;
    this.formIdType().reset();
  }

  selectIdType(idType: IdTypeModel): void {
    if (!idType) return;
    this.showForm = true;
    this.formIdType().patchValue({
      name: idType.name
    });
  }

  newIdType() {
    this.selectedIdType = null;
    this.showForm = true;
    this.formIdType().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getIdTypes(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getIdTypes(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getIdTypes(1);
  }

  cancelForm(): void {
    this.formIdType().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getIdTypes(1);
  }
}
