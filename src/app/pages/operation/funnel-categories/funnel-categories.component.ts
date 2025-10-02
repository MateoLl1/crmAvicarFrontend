import { Component, OnInit, signal } from '@angular/core';
import { FunnelCategoryModel } from '../../../models/funnel-category.model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { FunnelCategoryService } from '../../../services/funnel-category.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import { saveAs } from 'file-saver';

@Component({
  selector: 'app-funnel-categories',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './funnel-categories.component.html',
  styleUrl: './funnel-categories.component.css'
})
export class FunnelCategoriesComponent implements OnInit {

  funnelCategories: FunnelCategoryModel[] = [];
  selectedFunnelCategory: FunnelCategoryModel | null = null;
  showForm: boolean = false;

  // Paginación
  currentPage = 1;
  lastPage = 1;
  perPage = 10;
  total = 0;
  totalAll = 0;

  // Orden y búsqueda
  sortBy: string = 'id';
  sortOrder: string = 'desc';
  searchTerm: string = '';
  state: string = '1';

  // Mensajes
  alertMessage: string = '';

  // Formulario reactivo
  formFunnelCategory = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private funnelCategoryService: FunnelCategoryService) {}

  ngOnInit() {
    this.getFunnelCategories();
  }

  onSubmit(funnelCategory: FunnelCategoryModel) {
    if (this.selectedFunnelCategory?.id) {
      this.updateFunnelCategory(this.selectedFunnelCategory.id, funnelCategory);
    } else {
      this.createFunnelCategory(funnelCategory);
    }
  }

  getFunnelCategories(page: number = 1): void {
    this.funnelCategoryService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.funnelCategories = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createFunnelCategory(funnelCategory: FunnelCategoryModel): void {
    this.funnelCategoryService.store(funnelCategory).subscribe({
      next: (response) => {
        this.funnelCategories.unshift(response);
        this.getFunnelCategories();
        this.formFunnelCategory().reset();
      },
      error: () => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateFunnelCategory(id: number, funnelCategory: FunnelCategoryModel): void {
    this.funnelCategoryService.update(id, funnelCategory).subscribe({
      next: () => this.getFunnelCategories(),
      error: err => console.log(err)
    });
  }

  deleteFunnelCategory(id: number): void {
    this.funnelCategoryService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formFunnelCategory().reset();
        this.getFunnelCategories();
      },
      error: err => console.log(err)
    });
  }

  toggleState(id: number): void {
    this.funnelCategoryService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formFunnelCategory().reset();
        this.getFunnelCategories();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(funnelCategory: FunnelCategoryModel) {
    if (this.selectedFunnelCategory?.id === funnelCategory.id) {
      this.selectedFunnelCategory = null;
    } else {
      this.selectedFunnelCategory = funnelCategory;
    }
    this.showForm = false;
    this.formFunnelCategory().reset();
  }

  downloadExcel() {
    this.funnelCategoryService.exportExcel().subscribe({
      next: (blob: Blob) => saveAs(blob, 'FunnelCategories.xlsx'),
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.funnelCategoryService.exportPdf().subscribe({
      next: (blob: Blob) => saveAs(blob, 'Funnel Categories.pdf'),
      error: (err) => console.log(err)
    });
  }

  selectFunnelCategory(funnelCategory: FunnelCategoryModel): void {
    if (!funnelCategory) return;
    this.showForm = true;
    this.formFunnelCategory().patchValue({
      name: funnelCategory.name
    });
  }

  newFunnelCategory() {
    this.selectedFunnelCategory = null;
    this.showForm = true;
    this.formFunnelCategory().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getFunnelCategories(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getFunnelCategories(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getFunnelCategories(1);
  }

  cancelForm(): void {
    this.formFunnelCategory().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getFunnelCategories(1);
  }
}
