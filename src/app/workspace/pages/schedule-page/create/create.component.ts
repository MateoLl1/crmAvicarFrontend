import {ChangeDetectorRef, Component, signal} from '@angular/core';
import {ScheduleModel} from '../../../../models/schedule.model';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {ScheduleService} from '../../../../services/schedule.service';
import {ActivatedRoute, Router} from '@angular/router';
import {saveAs} from 'file-saver';
import {MatIcon} from '@angular/material/icon';
import {NgForOf, NgIf} from '@angular/common';

@Component({
  selector: 'app-create',
  standalone: true,
  imports: [
    FormsModule,
    MatIcon,
    NgForOf,
    NgIf,
    ReactiveFormsModule
  ],
  templateUrl: './create.component.html',
  styleUrl: './create.component.css'
})
export class CreateComponent {
  schedules: ScheduleModel[] = [];
  selectedSchedule: ScheduleModel | null = null;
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

  formSchedule = signal<FormGroup>(
    new FormGroup({
      description: new FormControl('', [Validators.required])
    })
  );

  constructor(
    private scheduleService: ScheduleService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    private route: ActivatedRoute

) {}

  ngOnInit() {
    this.getSchedules(1);
  }

  onSubmit(schedule: ScheduleModel) {
    if (this.selectedSchedule?.id) {
      this.updateSchedule(this.selectedSchedule.id, schedule);
    } else {
      this.createSchedule(schedule);
    }
  }

  getSchedules(page: number = 1): void {
    this.scheduleService.getAll(
      page,
      this.perPage,
      this.sortBy,
      this.sortOrder,
      this.searchTerm,
      this.state
    ).subscribe({
      next: response => {
        this.schedules = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
        this.cdr.detectChanges();

      },
      error: err => console.log(err)
    });
  }

  createSchedule(schedule: ScheduleModel): void {
    this.scheduleService.store(schedule).subscribe({
      next: (response) => {
        this.schedules.unshift(response);
        this.getSchedules();
        this.formSchedule().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }

  updateSchedule(id: number, schedule: ScheduleModel): void {
    this.scheduleService.update(id, schedule).subscribe({
      next: () => {
        this.getSchedules();
      },
      error: err => console.log(err)
    });
  }

  deleteSchedule(id: number): void {
    this.scheduleService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formSchedule().reset();
        this.getSchedules();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.scheduleService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Schedule.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.scheduleService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Schedule.pdf');
    });
  }

  toggleState(id: number): void {
    this.scheduleService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formSchedule().reset();
        this.getSchedules();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(schedule: ScheduleModel) {
    if (this.selectedSchedule?.id === schedule.id) {
      this.selectedSchedule = null;
    } else {
      this.selectedSchedule = schedule;
    }
    this.showForm = false;
    this.formSchedule().reset();
  }

  selectSchedule(schedule: ScheduleModel): void {
    if (!schedule) return;
    this.showForm = true;
    this.formSchedule().patchValue({
      description: schedule.description
    });
  }

  newSchedule() {
    this.selectedSchedule = null;
    this.showForm = true;
    this.formSchedule().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getSchedules(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getSchedules(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getSchedules(1);
  }

  cancelForm(): void {
    this.formSchedule().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getSchedules(1);
  }

  scheduleDetail(id: number): void {
    if (!id) return;
    this.router.navigate([id], { relativeTo: this.route });
  }
}
