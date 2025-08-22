import {Component, OnInit} from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {SaleFunnelService} from '../../../services/sale-funnel.service';
import {FunnelCategoryService} from '../../../services/funnel-category.service';
import {SaleFunnelModel, FunnelCategoryModel} from '../../../models/model.index';
import {CdkDrag} from '@angular/cdk/drag-drop';
import {NgForOf, NgIf} from '@angular/common';
import {FormsModule} from '@angular/forms';

@Component({
  selector: 'app-sale-funnels',
  standalone: true,
  imports: [
    MatIcon,
    CdkDrag,
    NgForOf,
    FormsModule,
    NgIf
  ],
  templateUrl: './sale-funnels.component.html',
  styleUrl: './sale-funnels.component.css'
})
export class SaleFunnelsComponent implements OnInit {
  saleFunnels: SaleFunnelModel[] = [];
  funnelCategories: FunnelCategoryModel[] = [];

  showForm: boolean = false;
  lastPage = 1;
  state: string = '1';
  editingFunnels = new Set<number>();
  showCreateForm = false;
  newFunnel: SaleFunnelModel = {
    name: '',
    description: '',
    state: '1',
    funnel_category_id: null
  };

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

  createSaleFunnel(): void {
    if (!this.newFunnel.name?.trim()) return;

    this.saleFunnelService.store(this.newFunnel).subscribe({
      next: (funnel) => {
        this.getSaleFunnels();
        this.newFunnel = { name: '', description: '', state: '1' };
        this.showCreateForm = false;

        console.log('Funnel creado:', funnel);
      },
      error: (err) => console.error('Error al crear funnel:', err)
    });
  }

  cancelCreate(): void {
    this.newFunnel = { name: '', description: '', state: '1' };
    this.showCreateForm = false;
  }

  toggleEdit(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;

    if (this.editingFunnels.has(funnel.id)) {
      this.editingFunnels.delete(funnel.id);
    } else {
      this.editingFunnels.add(funnel.id);
    }
  }
  isEditing(funnel: SaleFunnelModel): boolean {
    return funnel.id ? this.editingFunnels.has(funnel.id) : false;
  }

  updateSaleFunnel(funnel: SaleFunnelModel, closeEdit: boolean = true): void {
    if (!funnel.id) return;

    this.saleFunnelService.update(funnel.id, funnel).subscribe({
      next: () => {
        if (closeEdit && funnel.id != null) {
          this.editingFunnels.delete(funnel.id);
        }
        this.getSaleFunnels();
      },
      error: err => console.error(err)
    });
  }


  deleteSaleFunnel(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;
      this.saleFunnelService.delete(funnel.id).subscribe({
        next: () => {
          this.getSaleFunnels();
        },
        error: (err) => console.error('Error al eliminar funnel:', err)
      });
  }

  toggleState(funnel: SaleFunnelModel): void {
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

}
