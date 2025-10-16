import { Component, HostListener, inject } from '@angular/core';
import Swal from 'sweetalert2';
import { environments } from '../../../../../environments/environment.development';
import { ClasificationService } from '../../../../services/clasification.service';
import { CustomersService } from '../../../../services/customers.service';
import { PointofsaleService } from '../../../../services/pointofsale.service';
import { PricingService } from '../../../../services/pricing.service';
import * as bootstrap from 'bootstrap';
import { CreatecustomerComponent } from "../../customer/createcustomer/createcustomer.component";
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIcon } from "@angular/material/icon";
import { ClasificationComponent } from "../../../inventory/clasification/clasification.component";
import { TableComponent } from "../../../../shared/components/table/table.component";
import { NoteofsaleService } from '../../services/noteofsale.service';
import { AuthService } from '../../../../core/services/auth/auth.service';
import { get } from 'http';

@Component({
  selector: 'app-createnoteofsale',
  standalone: true,
  imports: [CreatecustomerComponent, CommonModule, FormsModule, MatIcon, ClasificationComponent, TableComponent],
  templateUrl: './createnoteofsale.component.html',
  styleUrl: './createnoteofsale.component.css'
})
export class CreatenoteofsaleComponent {
 private itemsS = inject(PricingService)
 private notesService = inject(NoteofsaleService)
 private clasificationS = inject(ClasificationService)
 private CustomerS = inject(CustomersService)
 private pointofsaleS = inject(PointofsaleService)
 private authS = inject(AuthService)
historysales:any[] = []
 selecteditem:any
 idsale = null;
itemsFactura:any[] = []
totalfactura:any
itemsnoteadded:any[] = []
 customerfinded:any 
 openDropdown = false;
 findcustomer = ''
 findproforma = ''
 clasificacionSelected = null;
 createcustomer = {}
 items:any[]=[]
 itemsAgregados:any[] = []
 clasification:any[] = []
 proforma = false;
 sale:any={
  id: null,
  number: null,
  date: null,
  employed: null,
  client: null,
  detailsales: [],
  subtotal: null,
  discount: null,
  tax: null,
  total: null
 }
  facture:{id:number|null , number:string|null} = {id:null , number:null};
 selectedItem: any = null;
 selectedItemIndex: number = -1;
 cliente = {}
 memo = ''
 date = new Date().toISOString().split('T')[0];
 buscar = ''
 userinfo = this.getuserinfo();
  ngOnInit(): void {
    this.getClasification()
    this.getitems()
  }

 roundToTwo(num: number | string | null | undefined): string {
   const numValue = parseFloat(String(num || 0));
   if (isNaN(numValue)) return "0.00";
   return (Math.round((numValue + Number.EPSILON) * 100) / 100).toFixed(2);
 }
  getuserinfo(){
    return this.authS.getUserInfo();
  }
openCategoryModal() {
   this.openDropdown = false;
    const modalElement = document.getElementById('categorymodal');
  
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
getitems(){
 this.itemsS.getdiscountitems({search: this.buscar , filtros: {clasification: this.clasificacionSelected} } ).subscribe((data:any)=>{
      console.log(data);
      this.items = data.data;
      this.items.forEach(item => {
      const hoy = new Date();

   item.itempricelevel = []

  item.discount_item = []
      });
    })
}

  clasificationSelectedChange(id:any){
    this.clasificacionSelected = id;
    this.getitems()
  }

  buscaritem(){
    this.getitems()
  }
  getimage(item: any) {
    return item.photo ? `${environments.apiBaseUrl}/${item.photo}` : 'nan.png';
  }
  opensalesitemsmodal(){
    const modalElement = document.getElementById('SalesItemsmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
  closeSalesItemsmodal(){
    const modalElement = document.getElementById('SalesItemsmodal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if(modal) modal.hide();
    } 
  }

getFactura() {
  this.pointofsaleS.getSale(this.findproforma).subscribe((data: any) => {
    if (!data) {
      Swal.fire('No se encontró la factura', '', 'info');
      return;
    }
    
    this.customerfinded = data.client;

    this.proforma = false;
    const {id, ...todo} = data;
    this.idsale = id;
    this.sale = todo;
    this.itemsAgregados = [];

    data.detailsales.forEach((item: any) => {
      const originalPrice = parseFloat(item.unitprice ?? 0); // Precio original del producto
      const totalDiscount = parseFloat(item.discount ?? 0); // Descuento total aplicado
      const quantity = parseFloat(item.quantity ?? 1);
      
      // Calculo el precio con descuento aplicado
      const discountPerUnit = totalDiscount / quantity;
      const priceWithDiscount = originalPrice - discountPerUnit;

      const nuevoItem = {
        ...item,
        amount: quantity,
        name: item.item.name,
        
        price: originalPrice, 
        unitprice: item.unitprice,
        
        priceOriginal: originalPrice,
        priceWithLevel: priceWithDiscount, 
        subtotal: parseFloat(item.totalprice ?? 0),
        total: parseFloat(item.finalprice ?? 0),
        taxPercent: 0,
        taxValue:   0,
        discountApplied: totalDiscount,
        fromProforma: true, 
        discount_item: [],
        itempricelevel: []
      };

      this.itemsAgregados.push(nuevoItem);
    });
    this.itemsFactura = this.itemsAgregados.map((item:any)=>{
      return {
        product: item.item.name + ' ' + (item.item.description ?? ''),
        cantidad:item.amount,
        total: item.total,
        ...item,
      }
    })
    

      this.opensalesitemsmodal();


    console.log('Items agregados desde proforma:', this.itemsAgregados);
  });
}

Itemsnoteadded(){
  this.itemsAgregados = [];
  
  console.log(this.itemsnoteadded);
   this.itemsnoteadded.forEach((item:any)=>{
    
    this.itemsAgregados.push(item)
  });
    this.totalfactura = this.total().total;
  this.closeSalesItemsmodal();
}

 
filtershstories = {dateinit: this.date , dateend: this.date} 
SalesHistorifilter($event:any){
  this.filtershstories = $event;
  this.getcustomer();
}

  getcustomer(){
    this.CustomerS.getcustomers({search: this.findcustomer,filtros:this.filtershstories}).subscribe((data:any)=>{
      if(data.data.length == 0) {
        Swal.fire('No se encontró el cliente', '', 'info');
        return;
      }
      this.historysales = data.data[0].sales
  .filter((e: any) => e.type !== 2) // filtra los que NO son tipo 2
  .map((e: any) => ({
    ...e,
    id: e.id,
    number_sale: e.number,
    date: e.date,
    total: e.total,
  }));


      this.opensalehistory()
      this.customerfinded = data.data[0];
      this.closeCreateCustomer()
    })
  }
  
  
saleselected() {
  if(this.selecteditem == null) {
    Swal.fire('No se ha seleccionado ninguna factura', '', 'info');
    return;
  }
  this.findproforma = this.selecteditem.id;

  this.getFactura();
  this.closeSaleHistory();


}
  opensalehistory() {
    const modalElement = document.getElementById('SalesHistorimodal');

    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
  closeSaleHistory() {
    const modalElement = document.getElementById('SalesHistorimodal');

    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }

  openCreateCustomer() {
      const modalElement = document.getElementById('customermodal');
  
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }
    closeCreateCustomer() {
      const modalElement = document.getElementById('customermodal');
  
      if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
          modal.hide();
        }
      }
    }
  

getClasification(){
  this.clasificationS.getAll().subscribe((data:any)=>{
    this.clasification = data;
  })
}
agregaritem(item: any, newitem?: boolean) {
 

  const stockDisponible = item.amount ?? 1; 
  const cantidadAAgregar = 1;

  const totalAgregado = this.itemsAgregados
    .filter(i => i.id === item.id)
    .reduce((sum, i) => sum + i.amount, 0);



  const encontrado = this.itemsAgregados.find(i => i.id === item.id);

  if (!newitem && encontrado) {
    encontrado.amount += cantidadAAgregar;
    this.recalcularItem(encontrado);
    return;
  }

  const nuevoItem = {
    ...item,
    amount: Math.min(cantidadAAgregar, stockDisponible),
    priceOriginal: parseFloat(item.price ?? 0),
    priceWithLevel: parseFloat(item.price ?? 0),
    taxPercent: parseFloat(item.taxes?.percent ?? 0),
    subtotal: 0,
    discountApplied: 0,
    taxValue: 0,

    discount_item: (item.discount_item ?? []).filter((di: any) => {
      if (di.discount.state === 0) return false;
      const tipo = di.discount?.type ?? 1;

      if (tipo === 1) return true;

      if (tipo === 2) { 
        const hoy = new Date();
        const start = di.discount.dateinit ? new Date(di.discount.dateinit) : null;
        const end = di.discount.dateend ? new Date(di.discount.dateend) : null;
        return (!start || hoy >= start) && (!end || hoy <= end);
      }

      return false;
    }),

    itempricelevel: (item.itempricelevel ?? []).map((n: any) => ({
      ...n,
      percent: n.pricelevel?.percent,
      value: n.value,
      asc_desc: n.pricelevel?.asc_desc,
      type: n.pricelevel?.type,
      cuantity: n.pricelevel?.cuantity,
      dateinit: n.pricelevel?.dateinit,
      dateend: n.pricelevel?.dateend,
      aplicap: false 
    }))
  };

  nuevoItem.discount_item.forEach((di: any) => {
    const p = parseFloat(di.discount?.percent ?? 0);
    di.discount.percent = p;
    di.discount.percentOriginal = p;
    di.discount.description = di.discount.description ?? '';
    di.aplicap = false; 
  });

  this.recalcularItem(nuevoItem);

  this.itemsAgregados.push(nuevoItem);
}





recalcularItem(item: any) {
  const priceOriginal = parseFloat(item.priceOriginal ?? 0);
  const amount = item.amount ?? 1;
  const taxPercent = parseFloat(item.taxPercent ?? 0);
  const hoy = new Date();

  let priceWithLevel = priceOriginal;

  (item.itempricelevel ?? []).forEach((n: any) => {
    // Solo procesar niveles de precio que están marcados como aplicables
    if (!n.aplicap) return;
    
    console.log('Procesando nivel de precio:', {
      tipo: n.type,
      aplicap: n.aplicap,
      percent: n.percent,
      value: n.value,
      cuantity: n.cuantity,
      asc_desc: n.asc_desc
    });

    const tipo = n.type ?? 1;
    const percent = parseFloat(n.percent ?? 0);
    const cuantity = n.cuantity;

    if (tipo === 1 && percent > 0) {
      if (n.aplicap) {
        priceWithLevel = n.asc_desc
          ? priceWithLevel * (1 + percent / 100)
          : priceWithLevel * (1 - percent / 100);
      } else {
        priceWithLevel = parseFloat(item.costo ?? 0);
      }
    }

    if (tipo === 2) {
      const start = n.dateinit ? new Date(n.dateinit) : null;
      const end = n.dateend ? new Date(n.dateend) : null;

      if ((!start || hoy >= start) && (!end || hoy <= end)) {
        if (percent > 0) {
          priceWithLevel = n.asc_desc
            ? priceWithLevel * (1 + percent / 100)
            : priceWithLevel * (1 - percent / 100);
        } else if (n.value !== null) {
          priceWithLevel = n.value;
        }
      }
    }

    // Tipo 3 – manual
    if (tipo === 3 && n.value !== null) {
      priceWithLevel = parseFloat(n.value);
      // if (n.aplicap) {
      //   // Si aplicap es true, el valor se aplica al precio de venta
      // } else {
      //   // Si aplicap es false, el valor se aplica al costo y se usa como nuevo precio
      //   item.costoModificado = parseFloat(n.value);
      //   priceWithLevel = parseFloat(item.costo ?? 0); // El precio se reemplaza por el costo original
      // }
    }

    // Tipo 4 – mixto tipo 1 typo 3
    if (tipo === 4 && cuantity !== null && amount >= cuantity) {
      const bloques = Math.floor(amount / cuantity);
      const sobrantes = amount % cuantity;

      if (percent !== null && percent > 0) {
        if (n.aplicap) {
          const precioConDescuento = priceWithLevel * (1 - percent / 100);
          priceWithLevel =
            (precioConDescuento * cuantity * bloques + priceWithLevel * sobrantes) /
            amount;
        } else {
          const costoOriginal = parseFloat(item.costo ?? 0);
          priceWithLevel =
            (costoOriginal * cuantity * bloques + priceWithLevel * sobrantes) / amount;
        }
      } else if (n.value !== null) {
        const precioNivel = parseFloat(n.value);
        priceWithLevel =
          (precioNivel * cuantity * bloques + priceWithLevel * sobrantes) / amount;
      }
    }
  });

  item.priceWithLevel = priceWithLevel;

  const subtotalBase = priceWithLevel * amount;

  //  Aplicar descuentos 
  let discountAppliedTotal = 0;
  (item.discount_item ?? []).forEach((di: any) => {
    if (!di.aplicap) return; 
    
    const percent = parseFloat(di.discount?.percent ?? 0);
    const percentOriginal = parseFloat(di.discount?.percentOriginal ?? percent);
    const finalPercent = Math.min(percent, percentOriginal);

    discountAppliedTotal += (subtotalBase * finalPercent) / 100;
  });
  const subtotalConDescuento = subtotalBase - discountAppliedTotal;
  const taxValue = subtotalConDescuento * (taxPercent / 100);
  item.subtotal = subtotalConDescuento; 
  item.discountApplied = discountAppliedTotal;
  item.taxValue = taxValue;
  item.total = subtotalConDescuento + taxValue;
}
@HostListener('document:click', ['$event'])
onClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest('.btn-group')) {
    this.openDropdown = false;
  }}




deleteItem(index: number) {
  const item = this.itemsAgregados[index];
  
  // // No permitir eliminar items que vienen de proforma
  // if (this.idsale && item.fromProforma) {
  //   Swal.fire('No se pueden eliminar items de la proforma', 'Los items que vienen de la proforma no se pueden eliminar, solo se pueden agregar nuevos items.', 'warning');
  //   return;
  // }
  
  this.itemsAgregados.splice(index, 1);
}
 async guardar() {
 
  const now = new Date();
  
  // Debug: Vamos a ver los valores exactos antes de enviar
  console.log('=== DEBUG VALORES ANTES DE GUARDAR ===');
  this.itemsAgregados.forEach((item, index) => {
    console.log(`Item ${index + 1}:`, {
      name: item.name,
      price: item.price,
      priceOriginal: item.priceOriginal,
      priceWithLevel: item.priceWithLevel,
      costo: item.costo,
      costoModificado: item.costoModificado,
      amount: item.amount,
      subtotal: item.subtotal,
      taxValue: item.taxValue,
      total: item.total,
      finalprice_toFixed: this.roundToTwo(item.total)
    });
  });
  
  const totalesCalculados = this.total();
  console.log('Totales calculados por total():', {
    subtotal: totalesCalculados.subtotal,
    totaliva: totalesCalculados.totaliva,
    total: totalesCalculados.total,
    subtotal_toFixed: totalesCalculados.subtotal.toFixed(2),
    totaliva_toFixed: totalesCalculados.totaliva.toFixed(2),
    total_toFixed: totalesCalculados.total.toFixed(2)
  });
  
  let venta = {
    idtax: null, 
    idsale: this.idsale, 
    idclient: this.customerfinded?.id ?? null,
    idemployeds: 1, // partr de loguear al  usuaeio falta 
    date: now.toISOString().split('T')[0], 
    time: now.toTimeString().split(' ')[0], 
    subtotal: this.roundToTwo(this.total().subtotal),
    discount: this.roundToTwo(this.itemsAgregados.reduce((total, item) => {
      // Solo contar como descuento cuando el precio final es menor que el precio base
      const basePrice = item.priceWithLevel > item.price ? item.priceWithLevel : item.price;
      const finalPrice = item.priceWithLevel;
      const priceDifference = basePrice - finalPrice;
      const itemDiscount = priceDifference > 0 ? priceDifference * item.amount : 0;
      const totalItemDiscount = itemDiscount + (item.discountApplied || 0);
      return total + (totalItemDiscount >= 0 ? totalItemDiscount : 0);
    }, 0)),
    total: this.roundToTwo(this.total().total),
    tax: this.roundToTwo(this.total().totaliva),
    state: "1", 
    memo: this.memo, 
    
    
    detailsales: this.itemsAgregados.map(item => ({
      iditem: item.id,
      
      quantity: item.amount,
      // Si el precio con nivel es mayor que el precio original, usar el precio con nivel como unitprice
      unitprice: this.roundToTwo(
        (item.priceWithLevel > (item.price || 0)) ? 
        item.priceWithLevel : 
        (item.price || item.priceOriginal || item.priceWithLevel || 0)
      ),

      totalprice: this.roundToTwo(item.subtotal),
      finalprice: this.roundToTwo(item.total),
      unitcost: this.roundToTwo(
        item.costoModificado ?? 
        item.costo ?? 
        item.priceWithLevel ?? 
        item.price ?? 
        item.priceOriginal ?? 
        0
      ),
      totalcost: this.roundToTwo((
        (item.costoModificado ?? 
         item.costo ?? 
         item.priceWithLevel ?? 
         item.price ?? 
         item.priceOriginal ?? 
         0) * item.amount
      )),
      
      discount: (() => {
        const basePrice = item.priceWithLevel > item.price ? item.priceWithLevel : item.price;
        const finalPrice = item.priceWithLevel;
        const priceDifference = basePrice - finalPrice;
        const itemDiscount = priceDifference > 0 ? priceDifference * item.amount : 0;
        const totalItemDiscount = itemDiscount + (item.discountApplied || 0);
        return totalItemDiscount >= 0 ? this.roundToTwo(totalItemDiscount) : "0.00";
      })(),
      discountpercent: (() => {
        const basePrice = item.priceWithLevel > item.price ? item.priceWithLevel : item.price;
        if (basePrice <= 0) return "0.00";
        const finalPrice = item.priceWithLevel;
        const priceDifference = basePrice - finalPrice;
        const itemDiscount = priceDifference > 0 ? priceDifference * item.amount : 0;
        const totalItemDiscount = itemDiscount + (item.discountApplied || 0);
        if (totalItemDiscount <= 0) return "0.00";
        const percentage = (totalItemDiscount / (basePrice * item.amount)) * 100;
        return this.roundToTwo(percentage);
      })()
    }))
  };
  
  console.log(JSON.stringify(venta, null, 2));
  
  

    await this.notesService.createNoteofsale(venta).subscribe({
      next: (data:any) => {
  
         this.sale = data;
        this.facture = { ...this.facture, id: data.id, number: data.number };
        this.openMakePay()
      },
      error: (error:any) => {
        console.error('Error al guardar la venta:', error);
        Swal.fire('Error', 'No se pudo guardar la venta. Intenta nuevamente.', 'error');
      }
    });
  

}
 clean(){
  this.idsale = null;
  this.proforma = false;
  this.findproforma = ''
  this.buscar = ''
  this.itemsAgregados = []
  this.customerfinded = null;
  this.findcustomer = ''
  this.sale = {
    id: null,
    number: null,
    date: null,
    employed: null,
    client: null,
    detailsales: [],
    subtotal: null,
    discount: null,
    tax: null,
    total: null
   }
   this.facture = {id:null , number:null};
 }
  total(){
    let total = 0;
    this.itemsAgregados.forEach((item:any) => {
      total += item.total;
    });
    let subtotal = 0;
    this.itemsAgregados.forEach((item:any) => {
      subtotal += item.subtotal;
    });
    let totaliva = 0;
    this.itemsAgregados.forEach((item:any) => {
      totaliva += item.taxValue;
    });
    return {total , subtotal , totaliva};
  }
  openMakePay() {
      const modalElement = document.getElementById('makepaymodal');
  
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }
    closeMakePay() {
      const modalElement = document.getElementById('makepaymodal');
  
      if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
          modal.hide();
        }
      }
    }

 imprimirFactura(tipo: 'ticket' | 'a4', sale: any) {
   this.facture = { ...this.facture, id: sale.id, number: sale.number };
  // this.sale = sale;
   console.log(this.facture)
  // aun sin testear impresion , no tengo impresora jaj
  // configuracion firefox print.always_print_silent imprime directo sin dialogo
  // print.show_print_progress imprime el dialogo de impresion  firefox antiguo pero por si acaso 
  // --kiosk-printing para lo demas navegadores
  let contenido: string;

  if (tipo === 'ticket') {
    contenido = document.getElementById('ticket')?.innerHTML || '';
  } else {
    contenido = document.getElementById('a4')?.innerHTML || '';
  }

  const ventana = window.open('', '_blank', 'width=800,height=600');

  ventana!.document.open();
  ventana!.document.write(`
    <html>
      <head>
        <title>Factura</title>
        <style>
          /* Estilo global */
          body {
            margin: 0;
            font-family: monospace;
            font-size: 12px;
            -webkit-print-color-adjust: exact;
          }

          /* Ajustes por tipo */
          .ticket {
            width: 58mm;
            max-width: 58mm;
            padding: 5px;
          }

          .a4 {
            width: 210mm;
            padding: 15mm;
          }

          @media print {
            @page {
              size: ${tipo === 'ticket' ? '58mm auto' : 'A4'};
              margin: 0;
            }
          }
        </style>
      </head>
      <body class="${tipo}" onload="window.print(); window.close();">
        <div class="${tipo}">
          ${contenido}
        </div>
      </body>
    </html>
  `);
  ventana!.document.close();
}

   pagosrealizados(peyments:any[]){

     this.pointofsaleS.createpayments(peyments).subscribe(
       
       {
         next:(value)=> {
        Swal.fire('Exito', 'Los pagos se han registrado correctamente.', 'success');

        this.closeMakePay();
      }, error:(value) => {
        Swal.fire('Error', 'No se pudieron registrar los pagos.', 'error');
      }
    }

   )

   
}

openDiscountPriceLevelModal(item: any, index: number) {
  this.selectedItem = JSON.parse(JSON.stringify(item));
  this.selectedItemIndex = index;
  
  this.selectedItem.discount_item?.forEach((di: any) => {
    if (di.selected === undefined) di.selected = false; 
  });
  
  this.selectedItem.itempricelevel?.forEach((pl: any) => {
    if (pl.aplicap === undefined) pl.aplicap = false;
  });

  const modalElement = document.getElementById('discountPriceLevelModal');
  if (modalElement) {
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
  }
}

onDiscountChange(discount: any) {
  if (!discount.selected) {
    discount.discount.percent = discount.discount.percentOriginal;
  }
  this.updatePreviewPrices();
}



updatePreviewPrices() {
  if (!this.selectedItem) return;
  
  const priceOriginal = parseFloat(this.selectedItem.priceOriginal ?? 0);
  let priceWithLevel = priceOriginal;
  
  this.selectedItem.itempricelevel?.forEach((pl: any) => {
    if (!pl.aplicap) return;
    
    const tipo = pl.type ?? 1;
    const percent = parseFloat(pl.percent ?? 0);
    
    if (tipo === 1 && percent > 0) {
      priceWithLevel = pl.asc_desc
        ? priceWithLevel * (1 + percent / 100)
        : priceWithLevel * (1 - percent / 100);
    } else if (tipo === 3 && pl.value) {
      priceWithLevel = pl.value;
    }
  });
  
  this.selectedItem.priceWithLevel = priceWithLevel;
}

calculatePreviewPrice(): number {
  if (!this.selectedItem) return 0;
  
  let finalPrice = this.selectedItem.priceWithLevel || this.selectedItem.priceOriginal || 0;
  
  this.selectedItem.discount_item?.forEach((di: any) => {
    if (di.aplicap && di.discount?.percent > 0) {
      const discountAmount = finalPrice * (di.discount.percent / 100);
      finalPrice -= discountAmount;
    }
  });
  
  return finalPrice;
}


}
