import { Component, EventEmitter, Output } from '@angular/core';
import { DiscountComponent } from "../discount/discount.component";
import { PricelevelComponent } from "../pricelevel/pricelevel.component";

@Component({
  selector: 'app-showpricing',
  standalone: true,
  imports: [DiscountComponent, PricelevelComponent],
  templateUrl: './showpricing.component.html',
  styleUrl: './showpricing.component.css'
})
export class ShowpricingComponent {
   @Output() Aplicardescuento = new EventEmitter<any>();
    @Output() Aplicarprecio = new EventEmitter<any>();
 
  aplicardescuento($event:any){
    this.Aplicardescuento.emit($event);
  }
  aplicarprecio($event:any){
 this.Aplicarprecio.emit($event);
  }

}
