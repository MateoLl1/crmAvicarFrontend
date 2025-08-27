import {Component, OnInit, signal, } from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {SaleFunnelService} from '../../../services/sale-funnel.service';
import {FunnelCategoryService} from '../../../services/funnel-category.service';
import {SaleFunnelModel, FunnelCategoryModel, FunnelStageModel} from '../../../models/model.index';
import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem} from '@angular/cdk/drag-drop';
import {NgForOf, NgIf} from '@angular/common';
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
    MenuSaleFunnelsComponent
  ],
  templateUrl: './sale-funnels.component.html',
  styleUrl: './sale-funnels.component.css'
})
export class SaleFunnelsComponent implements OnInit {

  stages: FunnelStageModel[] = [];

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

  dropState(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.stages, event.previousIndex, event.currentIndex);
  }

  get dropListIds(): string[] {
    return this.stages.map(s => 'list-' + s.id);
  }

  dropClient(event: CdkDragDrop<string[]>) {
    if (event.previousContainer === event.container) {
      moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
    } else {
      transferArrayItem(
        event.previousContainer.data,
        event.container.data,
        event.previousIndex,
        event.currentIndex
      );
    }
  }

}
