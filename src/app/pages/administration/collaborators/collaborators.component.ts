import {Component, OnInit, signal} from '@angular/core';
import {CollaboratorModel} from '../../../models/model.index';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {CollaboratorService} from '../../../services/collaborator.service';
import {CommonModule} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-collaborators',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './collaborators.component.html',
  styleUrl: './collaborators.component.css'
})
export class CollaboratorsComponent  implements OnInit{
  collaborators: CollaboratorModel[] = []
  selectedCollaborator: CollaboratorModel | null = null;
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

  formCollaborator = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  )

  constructor(private collaboratorService: CollaboratorService) {
  }
  ngOnInit() {
    this.getCollaborators()
  }

  onSubmit(collaborator: CollaboratorModel){
    if (this.selectedCollaborator?.id) {
      this.updateCollaborator(this.selectedCollaborator.id, collaborator);
    } else {
      this.createCollaborator(collaborator);
    }
  }

  getCollaborators(page: number = 1): void {
    this.collaboratorService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.collaborators = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createCollaborator(collaborator: CollaboratorModel): void {
    this.collaboratorService.store(collaborator).subscribe({
      next: (response) => {
        this.collaborators.unshift(response);
        this.getCollaborators();
        this.formCollaborator().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }


  updateCollaborator(id: number, collaborator: CollaboratorModel): void {
    this.collaboratorService.update(id, collaborator).subscribe({
      next: data => {
        this.getCollaborators();
      },
      error: err => console.log(err)
    });
  }

  deleteCollaborator(id: number): void {
    this.collaboratorService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formCollaborator().reset();
        this.getCollaborators();
      },
      error: err => console.log(err)
    });
  }

  toggleState(id: number):void{
    this.collaboratorService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formCollaborator().reset();
        this.getCollaborators();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(collaborator: CollaboratorModel) {
    if (this.selectedCollaborator?.id === collaborator.id) {
      this.selectedCollaborator = null;
    } else {
      this.selectedCollaborator = collaborator;
    }
    this.showForm = false;
    this.formCollaborator().reset();
  }

  downloadExcel() {
    this.collaboratorService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Collaborators.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.collaboratorService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Collaboratorsadasdas.pdf'); // igual para PDF
    });
  }

  selectCollaborator(collaborator: CollaboratorModel): void {
    if (!collaborator) return;
    this.showForm = true;
    this.formCollaborator().patchValue({
      name: collaborator.name
    });
  }

  newCollaborator() {
    this.selectedCollaborator = null;
    this.showForm = true;
    this.formCollaborator().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getCollaborators(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getCollaborators(this.currentPage + 1);
    }
  }
  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getCollaborators(1);
  }

  cancelForm(): void {
    this.formCollaborator().reset();
    this.showForm = false;
  }
  onSearch(): void {
    this.getCollaborators(1);
  }
}

