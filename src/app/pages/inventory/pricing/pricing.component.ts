import { Component, inject } from '@angular/core';
import { MatTabsModule } from '@angular/material/tabs';
import { PricingService } from '../../../services/pricing.service';
import { TableComponent } from '../../../shared/components/table/table.component';
import { MatIcon } from '@angular/material/icon';
import { ShowpricingComponent } from './showpricing/showpricing.component';
import * as bootstrap from 'bootstrap';
import Swal from 'sweetalert2';
import { forkJoin } from 'rxjs';
import { EditpricingComponent } from './editpricing/editpricing.component';
import { GroupService } from '../../../services/group.service';
import { SubGroupService } from '../../../services/sub-group.service';
import { ClasificationService } from '../../../services/clasification.service';
@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [
    TableComponent,
    MatTabsModule,
    MatIcon,
    ShowpricingComponent,
    EditpricingComponent,
  ],
  templateUrl: './pricing.component.html',
  styleUrl: './pricing.component.css',
})
export class PricingComponent {
  all = false;
  page = 1;
  endpage = 1;
  search = '';
  filters: any;
  private groupS = inject(GroupService);
  private subgroupS = inject(SubGroupService);
  private clasificaS = inject(ClasificationService);

  getFilters() {
    this.filters = [];
    this.filters.push({
      field: 'state',
      label: 'stado',
      value: '1',
      options: [
        { id: 1, description: 'Activo' },
        { id: 2, description: 'Inactivo' },
      ],
    });
    this.clasificaS.getAll().subscribe((e: any) => {
      console.log(e);
      this.filters.push({
        field: 'clasification',
        label: 'clasificacion',
        value: '',
        options: e,
      });
    });
    this.groupS.getAll({ all: true }).subscribe((e: any) => {
      this.filters.push({
        field: 'group',
        label: 'Grupo',
        value: '',
        options: e,
      });
    });
    this.subgroupS.getAll({ all: true }).subscribe((e: any) => {
      this.filters.push({
        field: 'subgroup',
        label: 'Sub grupo',
        value: '',
        options: e,
      });
    });
  }
  filtersselected(e: any) {
    this.getitems({search: this.search, all: this.all, filtro: e });
  }

  private pricingS = inject(PricingService);
  data: any = [];
  ngOnInit(): void {
    this.getFilters();1
    this.getitems( {all: this.all ,filtro:{state:1} });
  }
  openmodalshoweditpricingitem() {
    if (this.selecionados.length != 1) {
      Swal.fire({
        icon: 'warning',
        title: 'Seleccione un solo artículo para editar',
        showConfirmButton: false,
        timer: 1500,
      });
    } else {
      // item modal c abre
      var myModal = new bootstrap.Modal(
        document.getElementById('editpricingmodal')!,
        {
          keyboard: false,
        }
      );
      myModal.show();
    }
  }
 All(){
    this.all=!this.all;
    this.getitems({ all: this.all });
 }
getitems(
  {
    all = false,
    page = 1,
    search = '',
    filtro = null,
  }: {
    all?: boolean;
    page?: number;
    search?: string;
    filtro?: any;
  }
) {
  this.data = [];
  this.pricingS
    .getdiscountitems({ all: all, page: page, search: search, filtros: filtro })
    .subscribe((data: any) => {
      const today = new Date();
      let dataall = data.data;
      this.page = data.current_page;
      this.endpage = data.last_page;
      if (this.all) {
        dataall = data;
      }

      this.data = dataall.map((item: any) => {
        const priceBase = parseFloat(item.price);
        const costoBase = parseFloat(item.costo);

        // ======================
        // DESCUENTOS
        // ======================
        let descuentosAplicados: string[] = [];
        let descuentosNoAplicados: string[] = [];
        let descuentoPorcentajeTotal = 0;

        (item.discount_item || []).forEach((di: any) => {
          const d = di.discount;
          let aplica = true;

          if (d.type === 2) {
            const fechaInicio = new Date(d.dateinit);
            const fechaFin = new Date(d.dateend);
            if (today < fechaInicio || today > fechaFin) aplica = false;
          }

          if (aplica && d.state === 1) {
            descuentoPorcentajeTotal += parseFloat(d.percent);
            descuentosAplicados.push(d.description);
          } else {
            descuentosNoAplicados.push(d.description);
          }
        });

        const descuentoTotal = (priceBase * descuentoPorcentajeTotal) / 100;
        const precioConDescuentos = priceBase - descuentoTotal;

        // ======================
        // PRICE LEVELS
        // ======================
        let priceLevelAplicados: string[] = [];
        let priceLevelNoAplicados: string[] = [];
        let priceLevelTotal = 0;
        let costoLevelTotal = 0;

        let finalPrice = precioConDescuentos;
        let finalCosto = costoBase;

        (item.itempricelevel || []).forEach((ipl: any) => {
          const pl = ipl.pricelevel;
          let aplica = true;

          if (pl.type === 2) {
            const fechaInicio = new Date(pl.dateinit);
            const fechaFin = new Date(pl.dateend);
            if (today < fechaInicio || today > fechaFin) aplica = false;
          }

        if (pl.cuantity > 0) {
  aplica = true; // con tener cuantity ya basta
}

          if (aplica && pl.state === 1) {
            priceLevelAplicados.push(pl.description);

            if (ipl.aplicap) {
              // === SOBRE PRECIO ===
              switch (pl.type) {
                case 1:
                case 2: {
                  const cambio = (priceBase * parseFloat(pl.percent)) / 100;
                  finalPrice = pl.asc_desc ? finalPrice + cambio : finalPrice - cambio;
                  priceLevelTotal += pl.asc_desc ? cambio : -cambio;
                  break;
                }

                case 3: { // valor fijo directo
                  if (ipl.value != null) {
                    const nuevoValor = parseFloat(ipl.value);
                    priceLevelTotal += (nuevoValor - finalPrice);
                    finalPrice = nuevoValor;
                  }
                  break;
                }

                case 4: { // porcentaje o valor directo
                  if (ipl.value != null) {
                    const nuevoValor4 = parseFloat(ipl.value);
                    priceLevelTotal += (nuevoValor4 - finalPrice);
                    finalPrice = nuevoValor4;
                  } else {
                    const cambio4 = (priceBase * parseFloat(pl.percent)) / 100;
                    finalPrice = pl.asc_desc ? finalPrice + cambio4 : finalPrice - cambio4;
                    priceLevelTotal += pl.asc_desc ? cambio4 : -cambio4;
                  }
                  break;
                }
              }
            } else {
              // === SOBRE COSTO ===
              switch (pl.type) {
                case 1:
                case 2: {
                  const cambioC = (costoBase * parseFloat(pl.percent)) / 100;
                  finalCosto = pl.asc_desc ? finalCosto + cambioC : finalCosto - cambioC;
                  costoLevelTotal += pl.asc_desc ? cambioC : -cambioC;
                  break;
                }

                case 3: {
                  if (ipl.value != null) {
                    const nuevoCosto = parseFloat(ipl.value);
                    costoLevelTotal += (nuevoCosto - finalCosto);
                    finalCosto = nuevoCosto;
                  }
                  break;
                }

                case 4: {
                  if (ipl.value != null) {
                    const nuevoCosto4 = parseFloat(ipl.value);
                    costoLevelTotal += (nuevoCosto4 - finalCosto);
                    finalCosto = nuevoCosto4;
                  } else {
                    const cambioC4 = (costoBase * parseFloat(pl.percent)) / 100;
                    finalCosto = pl.asc_desc ? finalCosto + cambioC4 : finalCosto - cambioC4;
                    costoLevelTotal += pl.asc_desc ? cambioC4 : -cambioC4;
                  }
                  break;
                }
              }
            }
          } else {
            priceLevelNoAplicados.push(pl.description);
          }
        });

        return {
          group: item.subgroup?.group?.description ?? null,
          subgroup: item.subgroup?.description ?? null,
          id: item.id ?? null,
          category: item.category?.description ?? null,
          name: item.name,
          description: item.description,
          price: priceBase.toFixed(2),
          costo: costoBase.toFixed(2),
          tipo: item.typeitem	 === 1 ? 'servicio' : 'producto',
          tasa: item.taxes?.description ?? null,
          descuento_total: descuentoTotal.toFixed(2),
          precio_total_descuento: precioConDescuentos.toFixed(2),
          pricelevel_total: priceLevelTotal.toFixed(2),
          costo_level_total: costoLevelTotal.toFixed(2),
          precio_final: finalPrice.toFixed(2),
          costo_final: finalCosto.toFixed(2),
          descuentos_aplicados: descuentosAplicados.join(', '),
          descuentos_no_aplicados: descuentosNoAplicados.join(', '),
          pricelevels_aplicados: priceLevelAplicados.join(', '),
          pricelevels_no_aplicados: priceLevelNoAplicados.join(', '),
        };
      });
    });
}



  selecionados: any = [];
  click($event?: any) {
    this.selecionados = $event;
    console.log($event);
  }

aplicarprecio($event: any) {
  Swal.fire({
    title: 'Desea aplicar el nivel de precio?',
    showCancelButton: true,
    confirmButtonText: 'aplicar',
  }).then((result) => {
    if (result.isConfirmed) {
      try {
        // Crear un array de observables para todos los items y pricelevels
        const requests = $event.flatMap((pricelevel: any) =>
          this.selecionados.map((item: any) => {
            const payload = {
              iditems: item.id,
              idpricelevel: pricelevel.id,
              value: pricelevel.value,
              aplicap: pricelevel.aplicap,
            };
            console.log(payload);
            return this.pricingS.createpricelevelitem(payload);
          })
        );

        // Ejecutar todos los requests en paralelo y esperar a que terminen
        forkJoin(requests).subscribe({
          next: () => {
            Swal.fire('Nivel de precio aplicado!', '', 'success');
            this.getitems({ all: this.all, filtro: { state: 1 } });
            this.closemodalshowpricing();
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Error al aplicar los niveles de precio', '', 'error');
          },
        });
      } catch (error) {
        console.error(error);
        Swal.fire('Error inesperado', '', 'error');
      }
    }
  });
}

  aplicardescuento($event: any) {
    Swal.fire({
      title: 'Desea aplicar el descuento?',
      showCancelButton: true,
      confirmButtonText: 'aplicar',
    }).then((result) => {
      if (result.isConfirmed) {
        try {
          for (let descount of $event) {
            for (let items of this.selecionados) {
              const payload = {
                iditems: items.id,
                iddiscount: descount.id,
              };
              console.log(payload);
              this.pricingS.creatediscountitem(payload).subscribe({
                next: () => {},
              });
            }
          }
          Swal.fire('descuento aplicado!', '', 'success');
          this.getitems({ all: this.all, filtro: { state: 1 } });
          this.closemodalshowpricing();
        } catch (error) {
          console.error(error);
        }
      }
    });

    console.log({ ...$event, ...this.selecionados });
  }

  closemodalshowpricing() {
    var myModalEl = document.getElementById('showpricingmodal');
    var modal = bootstrap.Modal.getInstance(myModalEl!);
    modal?.hide();
  }

  openmodalshoweditpricing() {
    if (this.selecionados.length != 1) {
      Swal.fire({
        icon: 'warning',
        title: 'Seleccione un solo artículo para editar',
        showConfirmButton: false,
        timer: 1500,
      });
    } else {
      // item modal c abre
    }
  }
  openmodalshowpricing() {
    if (this.selecionados.length < 1) {
      Swal.fire({
        icon: 'warning',
        title: 'Seleccione al menos un artículo',
        showConfirmButton: false,
        timer: 1500,
      });
    } else {
      var myModal = new bootstrap.Modal(
        document.getElementById('showpricingmodal')!,
        {
          keyboard: false,
        }
      );
      myModal.show();
    }
  }


buscar(event: any) {
  this.search = event;
    this.getitems({ search: event });
  }
 
  allbuton(event: any) {
    this.all = !this.all;
    this.getitems ({ all: this.all });
  }
  siguiente(event: any) {
   
    this.getitems({ page: event });
  }
  anterior(event: any) {
    this.getitems({ page: event });
  }

}
