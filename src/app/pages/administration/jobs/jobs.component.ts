import {Component, OnInit, signal} from '@angular/core';
import {JobModel} from '../../../models/model.index';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {JobService} from '../../../services/job.service';
import {CommonModule} from '@angular/common';
import {MatIcon} from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-jobs',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './jobs.component.html',
  styleUrl: './jobs.component.css'
})
export class JobsComponent implements OnInit {
  jobs: JobModel[] = []
  selectedJob: JobModel | null = null;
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

  formJob = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required])
    })
  )

  constructor(private jobService: JobService) {}

  ngOnInit() {
    this.getJobs()
  }

  onSubmit(job: JobModel) {
    if (this.selectedJob?.id) {
      this.updateJob(this.selectedJob.id, job);
    } else {
      this.createJob(job);
    }
  }

  getJobs(page: number = 1): void {
    this.jobService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.jobs = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createJob(job: JobModel): void {
    this.jobService.store(job).subscribe({
      next: (response) => {
        this.jobs.unshift(response);
        this.getJobs();
        this.formJob().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateJob(id: number, job: JobModel): void {
    this.jobService.update(id, job).subscribe({
      next: () => {
        this.getJobs();
      },
      error: err => console.log(err)
    });
  }

  deleteJob(id: number): void {
    this.jobService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formJob().reset();
        this.getJobs();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.jobService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Jobs.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.jobService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Jobs.pdf'); // igual para PDF
    });
  }

  toggleState(id: number): void {
    this.jobService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formJob().reset();
        this.getJobs();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(job: JobModel) {
    if (this.selectedJob?.id === job.id) {
      this.selectedJob = null;
    } else {
      this.selectedJob = job;
    }
    this.showForm = false;
    this.formJob().reset();
  }

  selectJob(job: JobModel): void {
    if (!job) return;
    this.showForm = true;
    this.formJob().patchValue({
      name: job.name
    });
  }

  newJob() {
    this.selectedJob = null;
    this.showForm = true;
    this.formJob().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getJobs(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getJobs(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getJobs(1);
  }

  cancelForm(): void {
    this.formJob().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getJobs(1);
  }
}
