import {Component, OnInit, signal, } from '@angular/core';
import {MatIcon} from '@angular/material/icon';
import {SaleFunnelService} from '../../../services/sale-funnel.service';
import {FunnelCategoryService} from '../../../services/funnel-category.service';
import {SaleFunnelModel, FunnelCategoryModel } from '../../../models/model.index';
import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray, transferArrayItem} from '@angular/cdk/drag-drop';
import {NgForOf, NgIf} from '@angular/common';
import {FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconButton} from '@angular/material/button';
import {MenuSaleFunnelsComponent} from '../../../components/menu-sale-funnels/menu-sale-funnels.component';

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

  funnel: SaleFunnelModel | null = null;

  constructor(private saleFunnelService: SaleFunnelService,
              private funnelCategoryService: FunnelCategoryService) {}
  ngOnInit() {
    this.getSaleFunnel()
  }

  getSaleFunnel(){
    this.saleFunnelService.show(1).subscribe({
      next: response => {
        this.funnel = response;
        console.log(response)
      },
      error: err => console.log(err)
    });
  }

  states = [
    { id: '1', name: 'Inicial', color: 'warning', items: ['Cliente A', 'Cliente B'] },
    { id: '2', name: 'Negociacion', color: 'success', items: ['Cliente C'] },
    { id: '3', name: 'Toma de decision', color: 'danger', items: ['Cliente D'] }
  ];

  dropState(event: CdkDragDrop<any[]>) {
    moveItemInArray(this.states, event.previousIndex, event.currentIndex);
  }

  get dropListIds(): string[] {
    return this.states.map(s => 'list-' + s.id);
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
