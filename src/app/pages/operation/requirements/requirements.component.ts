import { Component, OnInit, signal } from '@angular/core';
import { RequirementModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RequirementService } from '../../../services/requirement.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-requirements',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './requirements.component.html',
  styleUrl: './requirements.component.css'
})
export class RequirementsComponent implements OnInit {
  requirements: RequirementModel[] = [];
  selectedRequirement: RequirementModel | null = null;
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

  formRequirement = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private requirementService: RequirementService) {}

  ngOnInit() {
    this.getRequirements();
  }

  onSubmit(requirement: RequirementModel) {
    if (this.selectedRequirement?.id) {
      this.updateRequirement(this.selectedRequirement.id, requirement);
    } else {
      this.createRequirement(requirement);
    }
  }

  getRequirements(page: number = 1): void {
    this.requirementService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.requirements = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createRequirement(requirement: RequirementModel): void {
    this.requirementService.store(requirement).subscribe({
      next: (response) => {
        this.requirements.unshift(response);
        this.getRequirements();
        this.formRequirement().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateRequirement(id: number, requirement: RequirementModel): void {
    this.requirementService.update(id, requirement).subscribe({
      next: () => {
        this.getRequirements();
      },
      error: err => console.log(err)
    });
  }

  deleteRequirement(id: number): void {
    this.requirementService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formRequirement().reset();
        this.getRequirements();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.requirementService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Requirement.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.requirementService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Requirement.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.requirementService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formRequirement().reset();
        this.getRequirements();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(requirement: RequirementModel) {
    if (this.selectedRequirement?.id === requirement.id) {
      this.selectedRequirement = null;
    } else {
      this.selectedRequirement = requirement;
    }
    this.showForm = false;
    this.formRequirement().reset();
  }

  selectRequirement(requirement: RequirementModel): void {
    if (!requirement) return;
    this.showForm = true;
    this.formRequirement().patchValue({
      name: requirement.name
    });
  }

  newRequirement() {
    this.selectedRequirement = null;
    this.showForm = true;
    this.formRequirement().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getRequirements(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getRequirements(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getRequirements(1);
  }

  cancelForm(): void {
    this.formRequirement().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getRequirements(1);
  }
}
