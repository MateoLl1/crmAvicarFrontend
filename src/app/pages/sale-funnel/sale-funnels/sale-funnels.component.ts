import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {SaleFunnelService} from '../../../services/sale-funnel.service';
import {FunnelCategoryService} from '../../../services/funnel-category.service';
import {SaleFunnelModel, FunnelCategoryModel, RiskModel} from '../../../models/model.index';
import {CdkDrag, CdkDragDrop, moveItemInArray} from '@angular/cdk/drag-drop';
import {NgForOf, NgIf} from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconButton} from '@angular/material/button';

@Component({
  selector: 'app-sale-funnels',
  standalone: true,
  imports: [
    MatIcon,
    CdkDrag,
    NgForOf,
    FormsModule,
    NgIf,
    ReactiveFormsModule,
    MatIconButton
  ],
  templateUrl: './sale-funnels.component.html',
  styleUrl: './sale-funnels.component.css'
})
export class SaleFunnelsComponent implements OnInit {
  saleFunnels: SaleFunnelModel[] = [];
  funnelCategories: FunnelCategoryModel[] = [];

  showForm: boolean = false;
  showAccordion = true;

  lastPage = 1;
  state: string = '1';
  editingFunnels = new Set<number>();
  showCreateForm = false;


  formFunnel = signal<FormGroup>(
    new FormGroup({
      name: new FormControl<string | null>('', { validators: [Validators.required] }),
      description: new FormControl<string | null>(''),
      funnel_category_id: new FormControl<string | number | null>(null, { validators: [Validators.required] }),
    })
  );
  currentEditing: SaleFunnelModel | null = null;

  constructor(private saleFunnelService: SaleFunnelService,
              private funnelCategoryService: FunnelCategoryService) {}
  ngOnInit() {
    this.getSaleFunnels();
    this.getFunnelCategories();

  }
  getSaleFunnels(): void {
    this.saleFunnelService.getAll(this.state)
      .subscribe({
        next: response => {
          this.saleFunnels = response.data || [];
        },
        error: err => console.log(err)
      });
  }

  getFunnelCategories(): void {
    this.funnelCategoryService.getAll().subscribe({
      next: (res) => this.funnelCategories = res.data || [],
      error: (err) => console.error(err)
    });
  }

  createSaleFunnel(saleFunnel: SaleFunnelModel): void {
    if (this.formFunnel().invalid) {
      this.formFunnel().markAllAsTouched();
      return;
    }
    this.saleFunnelService.store(saleFunnel).subscribe({
      next: response => {
        this.saleFunnels.unshift(response);
        this.getSaleFunnels();
        this.formFunnel().reset();
        this.showCreateForm = false;
      },
      error: err => console.log(err)
    });
  }
  cancelCreate(): void {
    this.formFunnel().reset();
    this.showCreateForm = false;
  }

  toggleEdit(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;

    if (this.isEditing(funnel)) {
      this.editingFunnels.delete(funnel.id);
      this.currentEditing = null;
    } else {
      this.editingFunnels.clear(); // opcional: cerrar otros formularios
      this.editingFunnels.add(funnel.id);
      this.currentEditing = funnel;

      // cargar valores del funnel en el formulario
      this.formFunnel().setValue({
        name: funnel.name || '',
        description: funnel.description || '',
        funnel_category_id: funnel.funnel_category_id || '',
      });
    }
  }

  updateSaleFunnel(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;
    if (this.formFunnel().invalid) return;

    const formValue = this.formFunnel().value as Partial<SaleFunnelModel>;

    // 🔹 Comprobar si hubo cambios
    const hasChanges =
      funnel.name !== formValue.name ||
      funnel.description !== formValue.description ||
      funnel.funnel_category_id !== formValue.funnel_category_id;

    if (!hasChanges) {
      this.editingFunnels.delete(funnel.id);
      this.currentEditing = null;
      return;
    }

    const updated: SaleFunnelModel = {
      ...funnel,
      ...formValue
    };

    this.saleFunnelService.update(funnel.id, updated).subscribe({
      next: () => {
        this.editingFunnels.delete(funnel?.id!);
        this.currentEditing = null;
        this.getSaleFunnels();
      },
      error: err => console.error(err)
    });
  }


  deleteSaleFunnel(id: number): void {
    this.saleFunnelService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formFunnel().reset();
        this.getSaleFunnels();
      },
      error: err => console.log(err)
    });
  }

  cancelEdit(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;
    this.editingFunnels.delete(funnel.id);
    this.currentEditing = null;
  }


  isEditing(funnel: SaleFunnelModel): boolean {
    return funnel.id ? this.editingFunnels.has(funnel.id) : false;
  }

  toggleStateSaleFunnel(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;
    this.saleFunnelService.changeState(funnel.id).subscribe({
      next: () => {
        this.getSaleFunnels();
      },
      error: (err) => console.error('Error al cambiar estado del funnel:', err)
    });
  }
  get groupedFunnels() {
    const groups: { [key: number]: SaleFunnelModel[] } = {};

    for (const funnel of this.saleFunnels) {
      const categoryId = funnel.funnel_category_id ?? 0; // 0 para "sin categoría"
      if (!groups[categoryId]) {
        groups[categoryId] = [];
      }
      groups[categoryId].push(funnel);
    }
    return groups;
  }

  // getSaleFunnels(): void {
  //   this.saleFunnelService.getAll(this.state).subscribe({
  //     next: response => {
  //       this.saleFunnels = response.data || [];
  //
  //       // Agrupar funnels y actualizar signal reactivo
  //       const groups: { [key: number]: SaleFunnelModel[] } = {};
  //       this.saleFunnels.forEach(funnel => {
  //         const categoryId = funnel.funnel_category_id ?? 0;
  //         if (!groups[categoryId]) groups[categoryId] = [];
  //         groups[categoryId].push(funnel);
  //       });
  //       this.groupedFunnels;
  //     },
  //     error: err => console.error(err)
  //   });
  // }

  toggleAccordion() {
    this.showAccordion = !this.showAccordion;
  }

  // states = [
  //   { id: '1', name: 'En proceso', color: 'warning', items: ['Cliente A', 'Cliente B'] },
  //   { id: '2', name: 'Terminado', color: 'success', items: ['Cliente C'] },
  //   { id: '3', name: 'Fallido', color: 'danger', items: ['Cliente D'] }
  // ];
  // // Table
  //
  // dropClient(event: CdkDragDrop<string[]>) {
  //   if (event.previousContainer === event.container) {
  //     moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
  //   } else {
  //     transferArrayItem(
  //       event.previousContainer.data,
  //       event.container.data,
  //       event.previousIndex,
  //       event.currentIndex
  //     );
  //   }
  // }
  //
  // dropState(event: CdkDragDrop<any[]>) {
  //   moveItemInArray(this.states, event.previousIndex, event.currentIndex);
  // }
  //
  // get dropListIds(): string[] {
  //   return this.states.map(s => 'list-' + s.id);
  // }


}
