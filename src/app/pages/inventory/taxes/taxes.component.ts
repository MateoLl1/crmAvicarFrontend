import { Component, inject } from '@angular/core';
import { TaxService } from '../../../services/tax.service';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { CreatetaxesComponent } from "./createtaxes/createtaxes.component";
import * as bootstrap from 'bootstrap';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-taxes',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent, CreatetaxesComponent],
  templateUrl: './taxes.component.html',
  styleUrl: './taxes.component.css',
})
export class TaxesComponent {
  private taxesS = inject(TaxService);
  data: any[] = [];
  selected: any;
  dataselected: any;
  ngOnInit(): void {
    this.taxesS.getAll({ all: true }).subscribe((e: any) => {
      this.dataselected = e
      this.data =  e.map((item:any)=>{
        return {
          id: item.id,
          description: item.description,
          date: item.date,
          porcentaje: item.percent,
          default: item.default,
          codigo_Electronico:item.codigoelectronico,
          valor: item.value,
          costo:item.value
        };
      })
    
    });
  }
  rowclick(event:any){
    this.selected = this.dataselected.find((item:any)=> item.id === event.id)
    
  }

  newTax(): void {
 this.selected = null
   let modale =  document.getElementById('taxesmodal')
    const modal = new bootstrap.Modal(modale!);
    modal.show();
  }
  edit(){
    if(this.selected){
let modale =  document.getElementById('taxesmodal')
    const modal = new bootstrap.Modal(modale!);
    modal.show();
    }else{
      alert('Seleccione un registro');
    }
    
  }
  formssubmit(event:any){
    this.taxesS.create(event).subscribe((e:any)=>{
      Swal.fire({
        position: 'center',
        icon: 'success',
        title: 'Guardado correctamente',
        showConfirmButton: false,
        timer: 1500,})
    })
  

let modale = document.getElementById('taxesmodal');
  const modal = bootstrap.Modal.getInstance(modale!); 
  modal?.hide();
  }
}
