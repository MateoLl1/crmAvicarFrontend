import {Component, OnInit, signal} from '@angular/core';
import {SaleFunnelModel} from '../../models/sale-funnel.model';
import {FunnelCategoryModel} from '../../models/funnel-category.model';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {SaleFunnelService} from '../../services/sale-funnel.service';
import {FunnelCategoryService} from '../../services/funnel-category.service';
import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem} from '@angular/cdk/drag-drop';
import {MatIcon} from '@angular/material/icon';
import {NgForOf, NgIf} from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-sale-funnels',
  standalone: true,
  imports: [
    CdkDrag,
    CdkDropList,
    FormsModule,
    MatIcon,
    NgForOf,
    NgIf,
    ReactiveFormsModule,
],
  templateUrl: './menu-sale-funnels.component.html',
  styleUrl: './menu-sale-funnels.component.css'
})
export class MenuSaleFunnelsComponent implements OnInit{
  saleFunnels: SaleFunnelModel[] = [];
  funnelCategories: FunnelCategoryModel[] = [];

  showForm: boolean = false;
  showAccordion = false;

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
  groupedFunnels: { [key: number]: SaleFunnelModel[] } = {};

  constructor(private saleFunnelService: SaleFunnelService,
              private funnelCategoryService: FunnelCategoryService,
              private router: Router) {}
  ngOnInit() {
    this.getSaleFunnels();
    this.getFunnelCategories();

  }

  goToFunnel(funnel: SaleFunnelModel) {
    if (!funnel.id) return;
    this.router.navigate(['/sale-funnel/sale-funnels', funnel.id]);
  }

  getSaleFunnels(): void {
    this.saleFunnelService.getAll(this.state).subscribe({
      next: response => {
        this.saleFunnels = response.data || [];
        this.buildGroups();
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
      this.editingFunnels.clear();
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
        const categoryId = updated.funnel_category_id ?? 0;
        const categoryFunnels = this.groupedFunnels[categoryId];

        if (categoryFunnels) {
          const index = categoryFunnels.findIndex(f => f.id === updated.id);
          if (index > -1) {
            categoryFunnels[index] = updated;
          }
        }

        this.editingFunnels.delete(funnel?.id!);
        this.currentEditing = null;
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

  buildGroups(): void {
    this.groupedFunnels = {};
    for (const funnel of this.saleFunnels) {
      const categoryId = funnel.funnel_category_id ?? 0;
      if (!this.groupedFunnels[categoryId]) {
        this.groupedFunnels[categoryId] = [];
      }
      this.groupedFunnels[categoryId].push(funnel);
    }
  }

  dropFunnel(event: CdkDragDrop<SaleFunnelModel[]>, categoryId: number): void {
    if (event.previousContainer === event.container) {
      moveItemInArray(this.groupedFunnels[categoryId], event.previousIndex, event.currentIndex);
    }
  }

  selectedFunnel: SaleFunnelModel | null = null;

  selectFunnel(funnel: SaleFunnelModel) {
    // this.selectedFunnel = funnel;
    this.showAccordion = false;
    this.router.navigate([`/sale-funnel/sale-funnels/${funnel.id}`]);

  }
  toggleAccordion() {
    this.showAccordion = !this.showAccordion;
  }
}
