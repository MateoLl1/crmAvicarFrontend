import { Component } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent],
  templateUrl: './items.component.html',
  styleUrl: './items.component.css'
})
export class ItemsComponent {
  data = [
    {id:2, name:"item 1", description:"description 1"},
    {id:3, name:"item 1", description:"description 1"},
    {id:1, name:"item 1", description:"description 1"},
  ]
 

}
