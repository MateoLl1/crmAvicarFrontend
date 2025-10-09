import {ChangeDetectorRef, Component, ElementRef, OnInit, signal, ViewChild} from '@angular/core';
import {NgForOf, NgIf} from '@angular/common';
import {ScheduleDetailService} from '../../../../services/schedule-detail.service';
import {ScheduleClassificationModel, ScheduleDetailModel} from '../../../../models/model.index';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {ScheduleClassificationService} from '../../../../services/schedule-classification.service';
import {MatIcon} from '@angular/material/icon';
declare var bootstrap: any;

@Component({
  selector: 'app-schedule-detail',
  standalone: true,
  imports: [
    NgForOf,
    ReactiveFormsModule,
    NgIf,
    MatIcon
  ],
  templateUrl: './schedule-detail.component.html',
  styleUrl: './schedule-detail.component.css'
})
export class ScheduleDetailComponent implements OnInit {

  @ViewChild('scheduleDetailModal') modal!: ElementRef;

  weekday: { id: number, name: string }[] = [
    { id: 1, name: 'Monday' },
    { id: 2, name: 'Tuesday' },
    { id: 3, name: 'Wednesday' },
    { id: 4, name: 'Thursday' },
    { id: 5, name: 'Friday' },
    { id: 6, name: 'Saturday' },
    { id: 0, name: 'Sunday' }
  ];

  selectedDays: number[] = [];
  schedulesByDay: { [key: number]: ScheduleDetailModel[] } = {};
  scheduleDetails: ScheduleDetailModel [] = []
  scheduleDetail: ScheduleDetailModel | null = null;
  scheduleClassifications: ScheduleClassificationModel [] = []
  id: string | null = null;
  private modalInstance: any;

  constructor(
    private route: ActivatedRoute,
    private scheduleDetailService: ScheduleDetailService,
    private scheduleClassificationService: ScheduleClassificationService,
    private cdr: ChangeDetectorRef

  ) {}

  scheduleForm = signal<FormGroup>(
    new FormGroup({
      id: new FormControl(null),
      schedule_id: new FormControl( this.id, [Validators.required]),
      schedule_classification_id: new FormControl('', [Validators.required]),
      time: new FormControl('', [Validators.required]),
      day: new FormControl(this.selectedDays, [Validators.required]),
    })
  )

  ngOnInit(): void {
    this.id = this.route.snapshot.paramMap.get('id');
    if (this.id) {
      this.scheduleForm().patchValue({
        schedule_id: this.id
      });
    }
    this.getScheduleDetails(this.scheduleForm().value.schedule_id);
    this.getScheduleClassifications();
  }

  ngAfterViewInit(): void {
    this.modalInstance = new bootstrap.Modal(this.modal.nativeElement);
  }

  toggleDay(id: number) {
    if (this.selectedDays.includes(id)) {
      this.selectedDays = this.selectedDays.filter(d => d !== id);
    } else {
      this.selectedDays.push(id);
    }
    this.scheduleForm().patchValue({
      day: this.selectedDays
    });
  }

  onCloseModal() {
    if (this.modalInstance) {
      this.modalInstance.hide();
    }

    document.body.classList.remove('modal-open');
    document.querySelectorAll('.modal-backdrop').forEach(el => el.remove());

    this.scheduleForm().reset({
      id: null,
      schedule_id: this.id,
      schedule_classification_id: '',
      time: '',
      day: []
    });

    this.selectedDays = [];
  }

  isSelected(id: number): boolean {
    return this.selectedDays.includes(id);
  }

  getScheduleDetails(scheduleId: number) {

    this.scheduleDetailService.getBySchedule(scheduleId).subscribe({
      next: response => {
        this.scheduleDetails = response.data || [];

        this.schedulesByDay = this.scheduleDetails.reduce((acc, detail) => {
          if (!acc[detail.day]) {
            acc[detail.day] = [];
          }
          acc[detail.day].push(detail);
          return acc;
        }, {} as { [key: number]: ScheduleDetailModel[] });
        this.cdr.detectChanges();
      },
      error: err => console.error(err)
    });
  }

  getScheduleClassifications() {
    this.scheduleClassificationService.getAll().subscribe({
      next: response => {
        this.scheduleClassifications = response.data;
      },
      error: err => console.error(err)
    });
  }

  getScheduleDetail(id: any) {
    this.scheduleDetailService.show(id).subscribe({
      next: (detail: ScheduleDetailModel) => {
        console.log(detail);
        this.scheduleDetail = detail;

        this.scheduleForm().patchValue({
          id: detail.id,
          schedule_id: detail.schedule_id ?? this.id,
          schedule_classification_id: detail.schedule_classification_id,
          time: detail.time,
          day: [detail.day]
        });
        this.modalInstance.show();


      },
      error: err => console.error(err)
    });
  }
  isInvalid(controlName: string): boolean {
    const control = this.scheduleForm().get(controlName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  private initForm() {
    this.scheduleForm().reset({
      id: null,
      schedule_id: this.id,
      schedule_classification_id: '',
      time: '',
      day: []
    });
    this.selectedDays = [];
  }

  onSubmit() {
    if (this.scheduleForm().invalid) {
      this.scheduleForm().markAllAsTouched();
      return;
    }

    if (this.scheduleForm().value.id == null) {
      this.createScheduleDetail(this.scheduleForm().value);
    } else {
      this.updateScheduleDetail(this.scheduleForm().value);
    }
  }

  createScheduleDetail(scheduleDetail: ScheduleDetailModel): void {
    this.scheduleDetailService.store(scheduleDetail).subscribe({
      next: (response) => {
        this.scheduleClassifications.unshift(response);
        this.getScheduleDetails(this.scheduleForm().value.schedule_id);
        this.onCloseModal();
      },
      error: err => console.error(err)
    });
  }

  updateScheduleDetail(scheduleDetail: ScheduleDetailModel): void {
    this.scheduleDetailService.update(scheduleDetail.id, scheduleDetail).subscribe({
      next: (response) => {
        this.scheduleClassifications.unshift(response);
        this.getScheduleDetails(this.scheduleForm().value.schedule_id);
        this.onCloseModal();
      },
      error: err => console.error(err)
    });
  }

  deleteDeparture(id: number): void {
    this.scheduleDetailService.delete(id).subscribe({
      next: () => {
        this.getScheduleDetails(this.scheduleForm().value.schedule_id);
      },
      error: err => console.log(err)
    });
  }

}
