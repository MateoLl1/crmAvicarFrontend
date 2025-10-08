import { Component, ElementRef, EventEmitter, inject, Output, ViewChild } from '@angular/core';
import * as bootstrap from 'bootstrap';
import { CreatediscountComponent } from "./creatediscount/creatediscount.component";
import { PricingService } from '../../../../services/pricing.service';
import { TableComponent } from "../../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../../shared/components/action-tool-bar/action-tool-bar.component";
import Swal from 'sweetalert2';

@Component({
  selector: 'app-discount',
  standalone: true,
  imports: [CreatediscountComponent, TableComponent, ActionToolBarComponent],
  templateUrl: './discount.component.html',
  styleUrl: './discount.component.css'
})
export class DiscountComponent {
 data:any=[];
   @Output() Aplicardescuento = new EventEmitter<any>();
 
private pricingS = inject(PricingService)

ngOnInit(): void {
  this.pricingS.getdiscounts().subscribe(data=>{
    this.data = data;
  }) }  

openmodal(){
  var myModal = new bootstrap.Modal(document.getElementById('discountmodal')!, {
    keyboard: false
  })
  myModal.show();
 }
 formsubmit($event:any){
  this.pricingS.creatediscount($event).subscribe(data=>{
    console.log(data);
    this.data.push(data);
    var myModalEl = document.getElementById('discountmodal');
    var modal = bootstrap.Modal.getInstance(myModalEl!); 
    modal?.hide();
   });
 }
 descuentoselecionado:any = [];
 aplicar(){
  if(this.descuentoselecionado.length === 0){
    Swal.fire({
      icon: 'error',
      title: 'Seleccione al menos un descuento para aplicar',
      showConfirmButton: false,
      timer: 1500,
    });
    return;
   }
   this.Aplicardescuento.emit(this.descuentoselecionado);
 }
 aplicardescuento($event:any){
  this.descuentoselecionado = $event;
 }
 selecteddiscount: any = null;
 new(){
    this.selecteddiscount = {
      id: null,
      description: '',
      percent: 0,
      dateinit: null,
      dateend: null,
      state: 1
    };
   this.openmodal();
 }
 edit() {
  this.selecteddiscount = this.descuentoselecionado[0]
     if (this.descuentoselecionado.length != 1) {
       Swal.fire({
         icon: 'error',
         title: 'Seleccione un registro para editar',
         showConfirmButton: false,
         timer: 1500,
       });
     } else {
       this.openmodal();
     }
   }
  delete() {
    if (this.descuentoselecionado.length < 1) {
      Swal.fire({
        icon: 'error',
        title: 'Seleccione un registro para eliminar',
        showConfirmButton: false,
        timer: 1500,
      });
    }else {
      Swal.fire({
        title: '¿Está seguro de eliminar los registros seleccionados?',
        text: "Esta acción no se puede deshacer.",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          // Aquí puedes llamar a tu servicio para eliminar los registros
          const deletePromises = this.descuentoselecionado.map((row: any) =>
            this.pricingS.deletediscount(row.id).toPromise()
          );
          Promise.all(deletePromises)
            .then(() => {
              // Filtrar los datos locales para eliminar los registros eliminados
              const idsToDelete = this.descuentoselecionado.map((row: any) => row.id);
              this.data = this.data.filter((item: any) => !idsToDelete.includes(item.id));
              this.descuentoselecionado = [];
              Swal.fire({
                icon: 'success',
                title: 'Registros eliminados',
                showConfirmButton: false,
                timer: 1500,
              });
            })
            .catch(() => {
              Swal.fire({
                icon: 'error',
                title: 'Error al eliminar los registros',
                text: 'Por favor, inténtelo de nuevo.',
              });
            });
        }
      });
    }}

}
