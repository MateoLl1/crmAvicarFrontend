import { Component, OnInit, signal } from '@angular/core';
import { TaskCategoryModel } from '../../../models/model.index';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { TaskCategoryService } from '../../../services/task-category.service';
import { CommonModule } from '@angular/common';
import { MatIcon } from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-task-categories',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './task-categories.component.html',
  styleUrl: './task-categories.component.css'
})
export class TaskCategoriesComponent implements OnInit {
  taskCategories: TaskCategoryModel[] = [];
  selectedTaskCategory: TaskCategoryModel | null = null;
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

  formTaskCategory = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  );

  constructor(private taskCategoryService: TaskCategoryService) {}

  ngOnInit() {
    this.getTaskCategories();
  }

  onSubmit(taskCategory: TaskCategoryModel) {
    if (this.selectedTaskCategory?.id) {
      this.updateTaskCategory(this.selectedTaskCategory.id, taskCategory);
    } else {
      this.createTaskCategory(taskCategory);
    }
  }

  getTaskCategories(page: number = 1): void {
    this.taskCategoryService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.taskCategories = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createTaskCategory(taskCategory: TaskCategoryModel): void {
    this.taskCategoryService.store(taskCategory).subscribe({
      next: (response) => {
        this.taskCategories.unshift(response);
        this.getTaskCategories();
        this.formTaskCategory().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateTaskCategory(id: number, taskCategory: TaskCategoryModel): void {
    this.taskCategoryService.update(id, taskCategory).subscribe({
      next: () => {
        this.getTaskCategories();
      },
      error: err => console.log(err)
    });
  }

  deleteTaskCategory(id: number): void {
    this.taskCategoryService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formTaskCategory().reset();
        this.getTaskCategories();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.taskCategoryService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Task Category.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.taskCategoryService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Task Category.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.taskCategoryService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formTaskCategory().reset();
        this.getTaskCategories();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(taskCategory: TaskCategoryModel) {
    if (this.selectedTaskCategory?.id === taskCategory.id) {
      this.selectedTaskCategory = null;
    } else {
      this.selectedTaskCategory = taskCategory;
    }
    this.showForm = false;
    this.formTaskCategory().reset();
  }

  selectTaskCategory(taskCategory: TaskCategoryModel): void {
    if (!taskCategory) return;
    this.showForm = true;
    this.formTaskCategory().patchValue({
      name: taskCategory.name
    });
  }

  newTaskCategory() {
    this.selectedTaskCategory = null;
    this.showForm = true;
    this.formTaskCategory().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getTaskCategories(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getTaskCategories(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getTaskCategories(1);
  }

  cancelForm(): void {
    this.formTaskCategory().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getTaskCategories(1);
  }
}
