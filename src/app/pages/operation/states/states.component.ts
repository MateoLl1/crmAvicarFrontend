import { Component, OnInit, signal } from '@angular/core';
import { StateModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { StateService } from '../../../services/state.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {CdkDragDrop, DragDropModule, moveItemInArray} from '@angular/cdk/drag-drop';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-states',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon,
    DragDropModule
  ],
  templateUrl: './states.component.html',
  styleUrl: './states.component.css'
})
export class StatesComponent implements OnInit {
  states: StateModel[] = [];
  selectedState: StateModel | null = null;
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

  formState = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private stateService: StateService) {}

  ngOnInit() {
    this.getStates();
  }

  onSubmit(stateModel: StateModel) {
    if (this.selectedState?.id) {
      this.updateState(this.selectedState.id, stateModel);
    } else {
      this.createState(stateModel);
    }
  }

  getStates(page: number = 1): void {
    this.stateService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.states = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createState(stateModel: StateModel): void {
    this.stateService.store(stateModel).subscribe({
      next: (response) => {
        this.states.unshift(response);
        this.getStates();
        this.formState().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateState(id: number, stateModel: StateModel): void {
    this.stateService.update(id, stateModel).subscribe({
      next: () => {
        this.getStates();
      },
      error: err => console.log(err)
    });
  }

  deleteState(id: number): void {
    this.stateService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formState().reset();
        this.getStates();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.stateService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'State.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.stateService.exportPdf().subscribe(blob => {
      saveAs(blob, 'State.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.stateService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formState().reset();
        this.getStates();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(stateModel: StateModel) {
    if (this.selectedState?.id === stateModel.id) {
      this.selectedState = null;
    } else {
      this.selectedState = stateModel;
    }
    this.showForm = false;
    this.formState().reset();
  }

  selectState(stateModel: StateModel): void {
    if (!stateModel) return;
    this.showForm = true;
    this.formState().patchValue({
      name: stateModel.name
    });
  }

  newState() {
    this.selectedState = null;
    this.showForm = true;
    this.formState().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getStates(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getStates(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getStates(1);
  }

  cancelForm(): void {
    this.formState().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getStates(1);
  }

  drop(event: CdkDragDrop<StateModel[]>) {
    // Reordenar en el frontend
    moveItemInArray(this.states, event.previousIndex, event.currentIndex);

    // Obtener IDs válidos
    const orderedIds = this.states.map(s => s.id).filter((id): id is number => !!id);

    // Enviar al backend
    this.stateService.updateOrder(orderedIds).subscribe({
      next: () => console.log('Orden actualizado correctamente'),
      error: err => console.error('Error al actualizar orden', err)
    });
  }
}
