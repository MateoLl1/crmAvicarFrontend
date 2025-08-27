import {Component, OnInit, signal, } from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {SaleFunnelService} from '../../../services/sale-funnel.service';
import {FunnelCategoryService} from '../../../services/funnel-category.service';
import {SaleFunnelModel, FunnelCategoryModel, FunnelStageModel} from '../../../models/model.index';
import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem} from '@angular/cdk/drag-drop';
import {NgForOf, NgIf, NgStyle} from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconButton} from '@angular/material/button';
import {MenuSaleFunnelsComponent} from '../../../components/menu-sale-funnels/menu-sale-funnels.component';
import {FunnelStageService} from '../../../services/funnel-stage.service';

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
    MatIconButton,
    CdkDropList,
    MenuSaleFunnelsComponent,
    NgStyle
  ],
  templateUrl: './sale-funnels.component.html',
  styleUrl: './sale-funnels.component.css'
})
export class SaleFunnelsComponent implements OnInit {

  stages: FunnelStageModel[] = [];

  showInputIndex: number | null = null;
  newStageName: string = '';
  constructor(private saleFunnelService: SaleFunnelService,
              private funnelStageService: FunnelStageService) {}
  ngOnInit() {
    this.getStageByFunnel()
  }

  getStageByFunnel(){
    this.saleFunnelService.stageBySaleFunnel(1, '1').subscribe({
      next: (response) => {
        this.stages = response.data;
        console.log('Stages:', this.stages);
      },
      error: (err) => {
        console.error('Error al cargar stages', err);
      }
    });
  }

  dropState(event: CdkDragDrop<FunnelStageModel[]>) {
    // 🚫 si el drop es en los bloqueados, ignorar
    if (event.currentIndex === 0 || event.currentIndex >= this.stages.length - 2) {
      return;
    }

    const draggedStage = event.item.data as FunnelStageModel;

    // quitamos el item de su posición actual
    const prevIndex = this.stages.findIndex(s => s.id === draggedStage.id);
    this.stages.splice(prevIndex, 1);

    // insertamos en la posición calculada
    this.stages.splice(event.currentIndex, 0, draggedStage);
  }


  showInput(index: number) {
    this.showInputIndex = index;
    this.newStageName = '';
  }

  trackByStage(index: number, stage: any): number {
    return stage.id; // o stage.position si no hay id
  }

  addStage(index: number) {
    if (!this.newStageName.trim()) {
      this.showInputIndex = null;
      return;
    }

    const newStage: { color: string; sale_funnel_id: number; name: string; position:number } = {
      name: this.newStageName,
      sale_funnel_id: 1,
      color: '#000',
      position: index + 1
    };
    console.log(newStage)
    // Guardar en backend
    this.funnelStageService.store(newStage).subscribe({
      next: (savedStage) => {
        // Insertar **después** de la posición actual del input
        this.stages.splice(index + 1, 0, savedStage);
        // Ocultar input antes de renderizar
        this.showInputIndex = null;
        this.getStageByFunnel()
      },
      error: (err) => {
        console.error('Error al crear stage', err);
        this.showInputIndex = null;
      }
    });
  }




  // movimiento de items dentro de cada stage

  // get dropListIds(): string[] {
  //   return this.stages.map(s => 'list-' + s.id);
  // }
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
}
