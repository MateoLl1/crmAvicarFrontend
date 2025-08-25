import { Component, OnInit, signal } from '@angular/core';
import { RiskModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RiskService } from '../../../services/risk.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-risk',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon,
    CdkDrag,
    CdkDropList
  ],
  templateUrl: './risk.component.html',
  styleUrls: ['./risk.component.css']
})
export class RiskComponent implements OnInit {
  risks: RiskModel[] = [];
  selectedRisk: RiskModel | null = null;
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

  formRisk = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private riskService: RiskService) {}

  ngOnInit() {
    this.getRisks();
  }

  onSubmit(risk: RiskModel) {
    if (this.selectedRisk?.id) {
      this.updateRisk(this.selectedRisk.id, risk);
    } else {
      this.createRisk(risk);
    }
  }

  getRisks(page: number = 1): void {
    this.riskService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state)
      .subscribe({
        next: response => {
          this.risks = response.data || [];
          this.currentPage = response.meta?.current_page || 1;
          this.lastPage = response.meta?.last_page || 1;
          this.total = response.meta?.total || 0;
          this.totalAll = response.meta?.total_all || 0;
        },
        error: err => console.log(err)
      });
  }

  createRisk(risk: RiskModel): void {
    this.riskService.store(risk).subscribe({
      next: response => {
        this.risks.unshift(response);
        this.getRisks();
        this.formRisk().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateRisk(id: number, risk: RiskModel): void {
    this.riskService.update(id, risk).subscribe({
      next: () => this.getRisks(),
      error: err => console.log(err)
    });
  }

  deleteRisk(id: number): void {
    this.riskService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formRisk().reset();
        this.getRisks();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.riskService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Risk.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.riskService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Risk.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.riskService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formRisk().reset();
        this.getRisks();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(risk: RiskModel) {
    if (this.selectedRisk?.id === risk.id) {
      this.selectedRisk = null;
    } else {
      this.selectedRisk = risk;
    }
    this.showForm = false;
    this.formRisk().reset();
  }

  selectRisk(risk: RiskModel): void {
    if (!risk) return;
    this.showForm = true;
    this.formRisk().patchValue({
      name: risk.name
    });
  }

  newRisk() {
    this.selectedRisk = null;
    this.showForm = true;
    this.formRisk().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getRisks(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getRisks(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getRisks(1);
  }

  cancelForm(): void {
    this.formRisk().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getRisks(1);
  }

  drop(event: CdkDragDrop<RiskModel[]>) {
    moveItemInArray(this.risks, event.previousIndex, event.currentIndex);
    const orderedIds = this.risks.map(r => r.id).filter((id): id is number => !!id);
    this.riskService.updateOrder(orderedIds).subscribe({
      next: () => console.log('Orden actualizado correctamente'),
      error: err => console.error('Error al actualizar orden', err)
    });
  }
}
