import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from "@angular/material/icon";

import { UsersService } from '../../services/users.service';
import { User } from '../../../core/interfaces/user.interface';

@Component({
  selector: 'workspace-user',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatIconModule
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css']
})
export class UserComponent implements OnInit {
  users = signal<User[]>([]);
  total = signal(0);
  loading = signal(false);

  editingUser = signal<User | null>(null);
  showForm = signal(false);

  userForm!: FormGroup;

  constructor(private usersService: UsersService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.loadUsers();
    this.buildForm();
  }

  buildForm(user?: User): void {
    this.userForm = this.fb.group({
      name: [user?.name || '', Validators.required],
      email: [user?.email || '', [Validators.required, Validators.email]],
      idrol: [user?.idrol || 1, Validators.required],
      password: ['']
    });

    if (!user) {
      // 👉 En creación, password requerido
      this.userForm.get('password')?.addValidators([Validators.required, Validators.minLength(6)]);
    }
  }

  loadUsers(): void {
    this.loading.set(true);
    this.usersService.getUsers(1, 10).subscribe({
      next: (res) => {
        this.users.set(res.data ?? []);
        this.total.set(res.total ?? 0);
        this.loading.set(false);
      },
      error: () => (this.loading.set(false))
    });
  }

  openCreateForm(): void {
    this.editingUser.set(null);
    this.buildForm();
    this.showForm.set(true);
  }

  openEditForm(user: User): void {
    this.editingUser.set(user);
    this.buildForm(user);
    this.showForm.set(true);
  }

  saveUser(): void {
    if (this.userForm.invalid) return;

    const formValues = { ...this.userForm.value };

    if (this.editingUser()) {
      // 👉 no enviar password si está vacío
      if (!formValues.password) {
        delete formValues.password;
      }

      this.usersService.updateUser(this.editingUser()!.id!, formValues).subscribe({
        next: () => {
          this.showForm.set(false);
          this.loadUsers();
        },
        error: (err) => console.error('❌ Error actualizando usuario', err)
      });
    } else {
      this.usersService.createUser(formValues).subscribe({
        next: () => {
          this.showForm.set(false);
          this.loadUsers();
        },
        error: (err) => console.error('❌ Error creando usuario', err)
      });
    }
  }

  deleteUser(id: number | undefined): void {
    if (!id) return;

    this.usersService.deleteUser(id).subscribe({
      next: () => this.loadUsers(),
      error: (err) => console.error('❌ Error eliminando usuario', err)
    });
  }
}
