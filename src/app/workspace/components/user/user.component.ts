import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from "@angular/material/icon";
import { forkJoin } from 'rxjs';

import { UsersService } from '../../services/users.service';
import { User } from '../../../core/interfaces/user.interface';
import { DeparturesService } from '../../../core/services/tenants/departure.service';
import { Departure } from '../../../core/interfaces/departure.interfaces';
import { RoleService } from '../../../core/services/tenants/role.service';
import { Role } from '../../../core/interfaces/role.interfaces';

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

  departures = signal<Departure[]>([]);
  roles = signal<Role[]>([]);
  departuresLoading = signal(false);

  editingUser = signal<User | null>(null);
  showForm = signal(false);

  userForm!: FormGroup;

  constructor(
    private usersService: UsersService,
    private departuresService: DeparturesService,
    private fb: FormBuilder,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadUsersDepsAndRoles();
  }

  private loadUsersDepsAndRoles(): void {
    this.loading.set(true);
    this.departuresLoading.set(true);

    forkJoin({
      usersRes: this.usersService.getUsers(1, 10),
      deps: this.departuresService.getAll(),
      rolesRes: this.roleService.getAll()
    }).subscribe({
      next: ({ usersRes, deps, rolesRes }) => {
        this.departures.set(deps ?? []);
        this.roles.set(rolesRes ?? []);

        const mapped = (usersRes.data ?? []).map(u => {
          const d = deps.find(x => x.id === (u.department_id ?? u.department?.id ?? 0));
          return d ? { ...u, department: { id: d.id, name: d.name } } : { ...u, department: null };
        });

        this.users.set(mapped);
        this.total.set(usersRes.total ?? 0);
        this.loading.set(false);
        this.departuresLoading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.departuresLoading.set(false);
      }
    });
  }

  buildForm(user?: User): void {
    this.userForm = this.fb.group({
      name: [user?.name || '', Validators.required],
      email: [user?.email || '', [Validators.required, Validators.email]],
      idrol: [user?.idrol || null, Validators.required],
      department_id: [user?.department_id ?? user?.department?.id ?? null, Validators.required],
      password: ['']
    });
    if (!user) {
      this.userForm.get('password')?.addValidators([Validators.required, Validators.minLength(6)]);
    }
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
      if (!formValues.password) delete formValues.password;
      this.usersService.updateUser(this.editingUser()!.id!, formValues).subscribe({
        next: () => {
          this.showForm.set(false);
          this.loadUsersDepsAndRoles();
        },
        error: (err) => console.error('Error actualizando usuario', err)
      });
    } else {
      this.usersService.createUser(formValues).subscribe({
        next: () => {
          this.showForm.set(false);
          this.loadUsersDepsAndRoles();
        },
        error: (err) => console.error('Error creando usuario', err)
      });
    }
  }

  deleteUser(id: number | undefined): void {
    if (!id) return;
    this.usersService.deleteUser(id).subscribe({
      next: () => this.loadUsersDepsAndRoles(),
      error: (err) => console.error('Error eliminando usuario', err)
    });
  }
}
