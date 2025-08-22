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
  showCategorySelect: boolean = false;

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

  getSaleFunnels(): void {
    this.saleFunnelService.getAll(this.state)
      .subscribe({
        next: response => {
          this.saleFunnels = response.data || [];
          this.lastPage = response.meta?.last_page || 1;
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
  assignCategory(funnel: any, category: any): void {
    // actualizar en el objeto actual
    funnel.category_id = category.id;
    funnel.category_name = category.name;
    this.updateSaleFunnel(funnel)
  }

  updateSaleFunnel(funnel: SaleFunnelModel): void {
    if (!funnel.id) return;

    this.saleFunnelService.update(funnel.id, funnel).subscribe({
      next: () => {
        if (funnel.id != null) {
          this.editingFunnels.delete(funnel.id);
        } // cerramos edición
        this.getSaleFunnels(); // refrescamos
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

  getCategories(): void {
    this.funnelCategoryService.getAll().subscribe({
      next: (response) => {
        this.funnelCategories = response.data || [];
        this.showCategorySelect = true; // mostramos el select
      },
      error: (err) => console.error('Error al cargar categorías:', err)
    });
  }

  ngOnInit() {
    this.getSaleFunnels();
    this.getFunnelCategories();

  }
}
