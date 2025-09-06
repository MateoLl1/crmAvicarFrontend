import { Component, inject } from '@angular/core';
import { SubGroupService } from '../../../services/sub-group.service';
import { SubGroupModel } from '../../../models/sub_group.model';
import { TableComponent } from '../../../shared/components/table/table.component';
import { SideBarComponent } from '../../../workspace/components/side-bar/side-bar.component';
import { ActionToolBarComponent } from '../../../shared/components/action-tool-bar/action-tool-bar.component';
import { GroupService } from '../../../services/group.service';
import { FormGroup, FormBuilder } from '@angular/forms';
import { DynamicField } from '../../../models/dinamicforms.model';
import { CreatesubgroupComponent } from "./createsubgroup/createsubgroup.component";
import * as bootstrap from 'bootstrap';
@Component({
  selector: 'app-groups',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent, CreatesubgroupComponent],
  templateUrl: './groups.component.html',
  styleUrl: './groups.component.css',
})
export class GroupsComponent {
 rowclicked(event: any) {
    this.selected = event
  }
  selected:any = null
  private SubGrousS = inject(SubGroupService);
  private GruposS = inject(GroupService);
  subtada: {
    descripcion: string;
    id: string;
    estado: string;
    grupo: string;
  }[] = [];
  data:any = []
  ngOnInit(): void {
this.GruposS.getAll().subscribe((e)=>{
 this.data = e

})

    this.SubGrousS.getAll().subscribe((data: SubGroupModel[]) => {
      this.subtada = data.map((d) => ({
        descripcion: d.description ?? '',
        id: String(d.id ?? 0),
        estado: String(d.state ?? 0),
        grupo: d.group?.description ?? '',
      }));

      console.log(data);
    });
  }

   openModal() {
    const modalElement = document.getElementById('exampleModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
}



