import { Component, OnInit, signal } from '@angular/core';
import {UsersService} from '../../../services/users.service';
import { FormsModule, ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { saveAs } from 'file-saver';
import { MatIcon } from '@angular/material/icon';
import {User} from '../../../../models/user.model';
import {NgForOf, NgIf} from '@angular/common';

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
  users: User[] = [];
  selectedUser: User | null = null;
  showForm = false;

  currentPage = 1;
  lastPage = 1;
  perPage = 10;
  total = 0;
  totalAll = 0;

  sortBy = 'id';
  sortOrder = 'desc';
  searchTerm = '';
  state = 'active';
  alertMessage = '';

  formUser = signal<FormGroup>(
    new FormGroup({
      name: new FormControl('', [Validators.required]),
      email: new FormControl('', [Validators.required, Validators.email]),
      address: new FormControl(''),
      language: new FormControl('es'),
      state: new FormControl('active')
    })
  );

  constructor(private userService: UsersService) {}

  ngOnInit() {
    this.getUsers();
  }

  onSubmit(user: User) {
    // if (this.selectedUser?.id) {
    //   this.updateUser(this.selectedUser.id, user);
    // } else {
    //   this.createUser(user);
    // }
  }

  getUsers(page: number = 1): void {
    // this.userService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
    //   next: response => {
    //     this.users = response.data || [];
    //     this.currentPage = response.meta?.current_page || 1;
    //     this.lastPage = response.meta?.last_page || 1;
    //     this.total = response.meta?.total || 0;
    //     this.totalAll = response.meta?.total_all || 0;
    //   },
    //   error: err => console.log(err)
    // });
  }

  createUser(user: Partial<User>): void {
    // this.userService.store(user).subscribe({
    //   next: (response) => {
    //     this.users.unshift(response);
    //     this.getUsers();
    //     this.formUser().reset();
    //   },
    //   error: err => this.alertMessage = 'Error al crear el usuario'
    // });
  }

  updateUser(id: number, user: Partial<User>): void {
    // this.userService.update(id, user).subscribe({
    //   next: () => {
    //     this.getUsers();
    //   },
    //   error: err => console.log(err)
    // });
  }

  deleteUser(id: number): void {
    // this.userService.delete(id).subscribe({
    //   next: () => {
    //     this.showForm = false;
    //     this.formUser().reset();
    //     this.getUsers();
    //   },
    //   error: err => console.log(err)
    // });
  }

  downloadExcel() {
    // this.userService.exportExcel().subscribe({
    //   next: (blob: Blob) => {
    //     saveAs(blob, 'Users.xlsx');
    //   },
    //   error: (err) => console.log(err)
    // });
  }

  downloadPdf() {
    // this.userService.exportPdf().subscribe(blob => {
    //   saveAs(blob, 'Users.pdf');
    // });
  }

  toggleState(id: number): void {
    // this.userService.changeState(id).subscribe({
    //   next: () => {
    //     this.showForm = false;
    //     this.formUser().reset();
    //     this.getUsers();
    //   },
    //   error: err => console.log(err)
    // });
  }

  selectOnly(user: User) {
    if (this.selectedUser?.id === user.id) {
      this.selectedUser = null;
    } else {
      this.selectedUser = user;
    }
    this.showForm = false;
    this.formUser().reset();
  }

  selectUser(user: User): void {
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

  newUser() {
    this.selectedUser = null;
    this.showForm = true;
    this.formUser().reset();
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
}
