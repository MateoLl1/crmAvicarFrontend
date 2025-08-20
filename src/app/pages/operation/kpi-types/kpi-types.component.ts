import {Component, OnInit, signal} from '@angular/core';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {CommonModule} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {KpiTypeModel} from '../../../models/model.index';
import {KpiTypeService} from '../../../services/kpi-type.service';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-kpi-types',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './kpi-types.component.html',
  styleUrl: './kpi-types.component.css'
})
export class KpiTypesComponent implements OnInit {
  kpiTypes: KpiTypeModel[] = [];
  selectedKpiType: KpiTypeModel | null = null;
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

  formKpiType = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private kpiTypeService: KpiTypeService) {}

  ngOnInit() {
    this.getKpiTypes();
  }

  onSubmit(kpiType: KpiTypeModel) {
    if (this.selectedKpiType?.id) {
      this.updateKpiType(this.selectedKpiType.id, kpiType);
    } else {
      this.createKpiType(kpiType);
    }
  }

  getKpiTypes(page: number = 1): void {
    this.kpiTypeService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.kpiTypes = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createKpiType(kpiType: KpiTypeModel): void {
    this.kpiTypeService.store(kpiType).subscribe({
      next: response => {
        this.kpiTypes.unshift(response);
        this.getKpiTypes();
        this.formKpiType().reset();
      },
      error: () => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateKpiType(id: number, kpiType: KpiTypeModel): void {
    this.kpiTypeService.update(id, kpiType).subscribe({
      next: () => {
        this.getKpiTypes();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.kpiTypeService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'KIP.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.kpiTypeService.exportPdf().subscribe(blob => {
      saveAs(blob, 'KIP.pdf'); // igual para PDF
    });
  }

  deleteKpiType(id: number): void {
    this.kpiTypeService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formKpiType().reset();
        this.getKpiTypes();
      },
      error: err => console.log(err)
    });
  }

  toggleState(id: number): void {
    this.kpiTypeService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formKpiType().reset();
        this.getKpiTypes();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(kpiType: KpiTypeModel) {
    if (this.selectedKpiType?.id === kpiType.id) {
      this.selectedKpiType = null;
    } else {
      this.selectedKpiType = kpiType;
    }
    this.showForm = false;
    this.formKpiType().reset();
  }

  selectKpiType(kpiType: KpiTypeModel): void {
    if (!kpiType) return;
    this.showForm = true;
    this.formKpiType().patchValue({
      name: kpiType.name
    });
  }

  newKpiType() {
    this.selectedKpiType = null;
    this.showForm = true;
    this.formKpiType().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getKpiTypes(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getKpiTypes(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getKpiTypes(1);
  }

  cancelForm(): void {
    this.formKpiType().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getKpiTypes(1);
  }
}
