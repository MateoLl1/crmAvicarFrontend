import { Component, inject } from '@angular/core';
import {MatTabsModule} from '@angular/material/tabs';
import { ItemsService } from '../../../services/items.service';
import { PricingService } from '../../../services/pricing.service';
import { TableComponent } from '../../../shared/components/table/table.component';
import { MatIcon } from "@angular/material/icon";
import { ShowpricingComponent } from "./showpricing/showpricing.component";
import * as bootstrap from 'bootstrap';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [TableComponent, MatTabsModule, MatIcon, ShowpricingComponent],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css'
})
export class PricingComponent {
  private pricingS = inject(PricingService)
  data:any = [];
ngOnInit(): void {
 this.getitems();
}

getitems(){
  this.pricingS.getdiscountitems().subscribe((data:any) => {
    const today = new Date();

    this.data = data.map((item: any) => {
      let descuentosAplicados: string[] = [];
      let descuentosNoAplicados: string[] = [];
      let descuentoTotal = 0;

      (item.discount_item || []).forEach((di: any) => {
        const d = di.discount;

        // Validar fechas si es tipo 2
        let aplica = true;
        if (d.type === 2) {
          const fechaInicio = new Date(d.dateinit);
          const fechaFin = new Date(d.dateend);

          if (today < fechaInicio || today > fechaFin) {
            aplica = false;
          }
        }

        if (aplica && d.state === 1) {
          descuentosAplicados.push(d.description);
          // calcular monto de descuento (% del price)
          descuentoTotal += (parseFloat(item.price) * parseFloat(d.percent)) / 100;
        } else {
          descuentosNoAplicados.push(d.description);
        }
      });

      const price = parseFloat(item.price);
      const precioTotal = (price - descuentoTotal);

      return {
        id: item.id,
        name: item.name,
        description: item.description,
        price: price.toFixed(2),
        descuento_total: descuentoTotal.toFixed(2),
        precio_total_descuento: precioTotal.toFixed(2),
        descuentos_aplicados: descuentosAplicados.join(", "),
        descuentos_no_aplicados: descuentosNoAplicados.join(", ")
      };
    });

    console.log(this.data);
  });
}


 selecionados:any = [];
 click($event?:any){
  this.selecionados = $event;
  console.log($event);
 }

 aplicardescuento($event:any){
  
Swal.fire({
  title: "Desea aplicar el descuento?",
  showCancelButton: true,
  confirmButtonText: "aplicar",
}).then((result) => {
  if (result.isConfirmed) {

    for( let items of this.selecionados){
      const payload = {
        iditems: items.id,
        iddiscount: $event.id
      }
      console.log(payload);
      this.pricingS.creatediscountitem(payload).subscribe({
        next:() => {
          Swal.fire("Saved!", "", "success");
        }
      });
    }
  }
});

  console.log({...$event ,  ...this.selecionados});
 }
 openmodalshowpricing(){
  if(this.selecionados.length<1) {
    Swal.fire({
      icon: 'warning',
      title: 'Seleccione al menos un artículo',
      showConfirmButton: false,
      timer: 1500
    });
  }else{
  var myModal = new bootstrap.Modal(document.getElementById('showpricingmodal')!, {
    keyboard: false
  })
  myModal.show();
  }

 }
}
