import { Component, inject } from '@angular/core';
import { TaxService } from '../../../services/tax.service';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";

@Component({
  selector: 'app-taxes',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent],
  templateUrl: './taxes.component.html',
  styleUrl: './taxes.component.css',
})
export class TaxesComponent {
  private taxesS = inject(TaxService);
  data: any[] = [];
  ngOnInit(): void {
    this.taxesS.getAll({ all: true }).subscribe((e: any) => {
      this.data =  e.map((item:any)=>{
        return { 
     id: item.id,
        description: item.description,
        date:item.date,
        amount:item.amount,
        values:item.value
        }
      })
    
    });
  }
}
