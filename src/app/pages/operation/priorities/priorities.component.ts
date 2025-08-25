import { Component, OnInit, signal } from '@angular/core';
import {PriorityModel, StateModel} from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { PriorityService } from '../../../services/priority.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray} from '@angular/cdk/drag-drop';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-priorities',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon,
    CdkDrag,
    CdkDropList
  ],
  templateUrl: './priorities.component.html',
  styleUrls: ['./priorities.component.css']
})
export class PrioritiesComponent implements OnInit {
  priorities: PriorityModel[] = [];
  selectedPriority: PriorityModel | null = null;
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

  formPriority = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private priorityService: PriorityService) {}

  ngOnInit() {
    this.getPriorities();
  }

  onSubmit(priority: PriorityModel) {
    if (this.selectedPriority?.id) {
      this.updatePriority(this.selectedPriority.id, priority);
    } else {
      this.createPriority(priority);
    }
  }

  getPriorities(page: number = 1): void {
    this.priorityService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state)
      .subscribe({
        next: response => {
          this.priorities = response.data || [];
          this.currentPage = response.meta?.current_page || 1;
          this.lastPage = response.meta?.last_page || 1;
          this.total = response.meta?.total || 0;
          this.totalAll = response.meta?.total_all || 0;
        },
        error: err => console.log(err)
      });
  }

  createPriority(priority: PriorityModel): void {
    this.priorityService.store(priority).subscribe({
      next: response => {
        this.priorities.unshift(response);
        this.getPriorities();
        this.formPriority().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updatePriority(id: number, priority: PriorityModel): void {
    this.priorityService.update(id, priority).subscribe({
      next: () => this.getPriorities(),
      error: err => console.log(err)
    });
  }

  deletePriority(id: number): void {
    this.priorityService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formPriority().reset();
        this.getPriorities();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.priorityService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Priority.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.priorityService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Priority.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.priorityService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formPriority().reset();
        this.getPriorities();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(priority: PriorityModel) {
    if (this.selectedPriority?.id === priority.id) {
      this.selectedPriority = null;
    } else {
      this.selectedPriority = priority;
    }
    this.showForm = false;
    this.formPriority().reset();
  }

  selectPriority(priority: PriorityModel): void {
    if (!priority) return;
    this.showForm = true;
    this.formPriority().patchValue({
      name: priority.name
    });
  }

  newPriority() {
    this.selectedPriority = null;
    this.showForm = true;
    this.formPriority().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getPriorities(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getPriorities(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getPriorities(1);
  }

  cancelForm(): void {
    this.formPriority().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getPriorities(1);
  }

  drop(event: CdkDragDrop<StateModel[]>) {
    // Reordenar en el frontend
    moveItemInArray(this.priorities, event.previousIndex, event.currentIndex);

    // Obtener IDs válidos
    const orderedIds = this.priorities.map(s => s.id).filter((id): id is number => !!id);

    // Enviar al backend
    this.priorityService.updateOrder(orderedIds).subscribe({
      next: () => console.log('Orden actualizado correctamente'),
      error: err => console.error('Error al actualizar orden', err)
    });
  }
}
