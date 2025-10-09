import {ChangeDetectorRef, Component, OnInit, signal} from '@angular/core';
import {UsersService} from '../../../services/users.service';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { saveAs } from 'file-saver';
import { MatIcon } from '@angular/material/icon';
import { UserWithSchedule } from '../../../../core/interfaces/user.interface';
import {NgForOf, NgIf} from '@angular/common';
import * as bootstrap from 'bootstrap';
import {ScheduleService} from '../../../../services/schedule.service';
import {ScheduleModel} from '../../../../models/schedule.model';

@Component({
  selector: 'app-assign',
  standalone: true,
  imports: [
    MatIcon,
    NgForOf,
    NgIf,
    ReactiveFormsModule,
    FormsModule
  ],
  templateUrl: './assign.component.html',
  styleUrl: './assign.component.css'
})
export class AssignComponent {
  users: UserWithSchedule[] = [];
  usersAll: UserWithSchedule[] = [];
  scheduleAll: ScheduleModel[] = [];

  selectedUser: UserWithSchedule | null = null;
  showForm = false;

  currentPage = 1;
  lastPage = 1;
  perPage = 10;
  total = 0;
  totalAll = 0;
  private userModal: bootstrap.Modal | null = null;

  sortBy = 'id';
  sortOrder = 'desc';
  searchTerm = '';
  state = 'active';
  alertMessage = '';

  formUser = signal<FormGroup>(
    new FormGroup({
      id: new FormControl(''),
      user_id: new FormControl('', Validators.required),
      schedule_id: new FormControl('', Validators.required),
    })
  );

  constructor(private userService: UsersService,
              private scheduleService: ScheduleService,
              private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.getUsers();
  }

  getUsers(page: number = 1): void {
    this.userService.getUsersWithSchedules(page, this.perPage).subscribe({
      next: (response) => {
        this.users = response.data;
        this.currentPage = response.current_page;
        this.total = response.total;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error cargando usuarios:', err);
      }
    });
  }

  getUsersAll(page: number = 1): void {
    this.userService.getUsers(page, this.perPage).subscribe({
      next: (response) => {
        this.usersAll = response.data;
        this.currentPage = response.current_page;
        this.total = response.total;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error cargando usuarios:', err);
      }
    });
  }

  getSchedules(): void {
    this.scheduleService.ItemSelected().subscribe({
      next: response => {
        this.scheduleAll = response.data || [];
        console.log(response.data)
        this.cdr.detectChanges();


      },
      error: err => console.log(err)
    });
  }

  onSubmit(): void {
    const formValue = this.formUser().value;

    if (formValue.user_id && formValue.schedule_id) {
      if (formValue.id) {
        this.updateAssign(formValue.user_id, formValue.schedule_id, formValue);
      } else {
        this.createAssign(formValue.user_id, formValue);
      }
    }
  }

  createAssign(userId: number, data: any): void {
    this.scheduleService.assignSchedule(userId, {
      schedule_id: data.schedule_id,
      tolerance: data.tolerance || 0,
      state: data.state || 'active'
    }).subscribe({
      next: (response) => {
        this.alertMessage = response.message;
        this.getUsers();
        this.formUser().reset();
        this.closeModal()
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  updateAssign(userId: number, scheduleId: number, data: any): void {
    this.scheduleService.updateAssignedSchedule(userId, scheduleId, {
      tolerance: data.tolerance || 0,
      state: data.state || 'active'
    }).subscribe({
      next: (response) => {
        this.alertMessage = response.message;
        this.getUsers();
        this.formUser().reset();
        this.closeModal();
      },
      error: (err) => {
        console.error(err);
      }
    });
  }

  deleteAssign(assignmentId: number): void {
    this.scheduleService.deleteAssignedSchedule(assignmentId).subscribe({
      next: (response) => {
        this.alertMessage = response.message;
        this.getUsers();
      },
      error: (err) => console.error(err)
    });
  }

  selectOnly(user: UserWithSchedule) {
    if (this.selectedUser?.assignment_id === user.assignment_id) {
      this.selectedUser = null;
    } else {
      this.selectedUser = user;
    }
    this.showForm = false;
    this.formUser().reset();
  }

  selectUser(user: UserWithSchedule): void {
    if (!user) return;
    this.showForm = true;
    this.formUser().patchValue({
      name: user.name,
      email: user.email,
      address: user.address,
      language: user.language,
      state: user.state
    });
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getUsers(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getUsers(this.currentPage + 1);
    }
  }

  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getUsers(1);
  }

  cancelForm(): void {
    this.formUser().reset();
    this.showForm = false;
  }

  onSearch(): void {
    this.getUsers(1);
  }

  openModal(mode: 'new' | 'edit') {
    const modalElement = document.getElementById('userModal');
    if (!modalElement) return;

    this.userModal = new bootstrap.Modal(modalElement);
    this.getUsersAll();
    this.getSchedules();

    if (mode === 'new') {
      this.selectedUser = null;
      this.formUser().reset();
    }
    else if (mode === 'edit' && this.selectedUser) {
      // 👇 Asegúrate de rellenar todos los campos necesarios
      this.formUser().patchValue({
        id: this.selectedUser.assignment_id, // el id de la fila en schedule_user
        user_id: this.selectedUser.user_id,  // el usuario relacionado
        schedule_id: this.selectedUser.schedule_id, // el horario asignado
      });
    }

    this.userModal.show();
  }



  closeModal() {
    this.userModal?.hide();
  }

}
