import { Component, ElementRef, EventEmitter, inject, Output, ViewChild } from '@angular/core';
import * as bootstrap from 'bootstrap';
import { CreatediscountComponent } from "./creatediscount/creatediscount.component";
import { PricingService } from '../../../../services/pricing.service';
import { TableComponent } from "../../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../../shared/components/action-tool-bar/action-tool-bar.component";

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
   this.Aplicardescuento.emit(this.descuentoselecionado);
 }
 aplicardescuento($event:any){
  this.descuentoselecionado = $event;
 }

}
