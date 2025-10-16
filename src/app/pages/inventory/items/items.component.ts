import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from '../../../shared/components/table/table.component';
import { ActionToolBarComponent } from '../../../shared/components/action-tool-bar/action-tool-bar.component';
import { CreateitemComponent } from './createitem/createitem.component';
import * as bootstrap from 'bootstrap';
import { ItemsService } from '../../../services/items.service';
import { MatIcon } from '@angular/material/icon';
import { ViewCustomFilesComponent } from './view-custom-files/view-custom-files.component';
import { json } from 'stream/consumers';
import { ExelService } from '../../../services/exel.service';
import { TemplateitemsService } from '../../../services/templateitems.service';
import Swal from 'sweetalert2';
import { ClasificationService } from '../../../services/clasification.service';
import { GroupService } from '../../../services/group.service';
import { SubGroupService } from '../../../services/sub-group.service';
import { filter } from 'rxjs';
import { EditpricingComponent } from '../pricing/editpricing/editpricing.component';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [
    TableComponent,
    ActionToolBarComponent,
    CreateitemComponent,
    MatIcon,
    ViewCustomFilesComponent,
    EditpricingComponent,
  ],
  templateUrl: './items.component.html',
  styleUrl: './items.component.css',
})
export class ItemsComponent implements OnInit {
  private itemS = inject(ItemsService);
  private excelService = inject(ExelService);
  private templateS = inject(TemplateitemsService);
  private clasificaS = inject(ClasificationService);
  private groupS = inject(GroupService);
  private subgroupS = inject(SubGroupService);
  filters: any;
  archivoSeleccionado: File | undefined;
  listadoCreaciones: any[] = [];
  listadoRechazados: any[] = [];

  itemSelected: any = null;
  datatable: any = [];
  all = false;
  page = 1;
  endpage = 1;
  scherch = '';
  datap = [];

  data: any = [];
  itemdata: any = null;
  isProcessing = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.templateS.getall('items').subscribe((e: any) => {
      if (e[0]) {
        this.datap = JSON.parse(e[0].customfields);
      }
    });

    this.getFilters();
    this.GetItems({ all: this.all, filtro: { state: 1 } });
  }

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
    this.filters.push({
      field: 'typo',
      label: 'tipo',
      value: '1',
      options: [
        { id: 0, description: 'inventario' },
        { id: 1, description: 'servicio' },
        { id: 2, description: 'Otros cargos' },
      ],
    });
    this.clasificaS.getAll().subscribe((e: any) => {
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

  GetItems({
    all = false,
    page = 1,
    search = '',
    filtro = null,
  }: {
    all?: boolean;
    page?: number;
    search?: string;
    filtro?: any;
  }) {
    this.itemS
      .getAll({ all, page, search, filtros: filtro })
      .subscribe((e: any) => {
        if (!all) {
          this.data = e.data;
        } else {
          this.data = e;
        }

        // aqui estan los campos personalizados por si algun dia toca cambiar la logica
        this.datatable = this.data.map((item: any) => {
          const datapObj = (this.datap || []).reduce((acc: any, d: any) => {
            acc[d.label] = null;
            return acc;
          }, {} as Record<string, any>);

          const raw =
            item.customfields ?? item.files ?? item.customFields ?? [];
          let customArray: any[] = [];

          if (!raw) {
            customArray = [];
          } else if (Array.isArray(raw)) {
            customArray = raw;
          } else if (typeof raw === 'string') {
            try {
              customArray = JSON.parse(raw);
              if (!Array.isArray(customArray)) {
                customArray = Object.keys(customArray).map((k) => {
                  const v = (customArray as any)[k];
                  return typeof v === 'object' && ('label' in v || 'value' in v)
                    ? { label: v.label ?? k, value: v.value ?? null }
                    : { label: k, value: v };
                });
              }
            } catch (e) {
              console.warn('customfields JSON parse failed:', e);
              customArray = [];
            }
          } else if (typeof raw === 'object') {
            customArray = Object.keys(raw).map((k) => {
              const v = (raw as any)[k];
              if (v && typeof v === 'object') {
                if ('label' in v && 'value' in v) return v;
                if ('value' in v) return { label: k, value: v.value };
                return { label: k, value: v };
              }
              return { label: k, value: v };
            });
          } else {
            customArray = [];
          }

          customArray.forEach((cf: any) => {
            if (!cf) return;
            const label = cf.label ?? cf.name;
            const value = cf.value ?? cf.description ?? '';

            if (!label) return;
            if (Object.prototype.hasOwnProperty.call(datapObj, label)) {
              datapObj[label] = value;
            }
          });

          return {
            clasification:
              item.subgroup?.group?.clasification?.description ?? null,
            group: item.subgroup?.group?.description ?? null,
            photo: item.photo ?? null,
            subgroup: item.subgroup?.description ?? null,
            id: item.id ?? null,
            category: item.category?.description ?? null,
            name: item.name ?? null,
            price: item.price ?? null,
            amount: item.amount ?? null,
            description: item.description ?? null,
            state: item.state === 1 ? 'Activo' : 'Inactivo',
            tipo:
              item.typeitem === 0
                ? 'inventario'
                : item.typeitem === 1
                ? 'servicio'
                : 'otros cargos',

            tasa: item.taxes?.description ?? null,
            costo: item.costo ?? null,
            ...datapObj,
          };
        });

        this.page = e.current_page;
        this.endpage = e.last_page;
      });
  }
  openmodalshoweditpricingitem() {
    if (!this.itemSelected) {
      Swal.fire({
        icon: 'warning',
        title: 'Seleccione un solo artículo para editar',
        showConfirmButton: false,
        timer: 1500,
      });
    } else {
      // item modal c abre
      const modalElement = document.getElementById('editpricingmodal');
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
    }
  }
  formS() {
    this.ngOnInit();
    this.closemodal();
  }
  buscar(event: any) {
    this.GetItems({ search: event });
  }
  filtersselected(e: any) {
    this.GetItems({ all: this.all, filtro: e });
  }
  allbuton(event: any) {
    this.all = !this.all;
    this.GetItems({ all: this.all });
  }
  siguiente(event: any) {
    this.GetItems({ page: event });
  }
  anterior(event: any) {
    this.GetItems({ page: event });
  }
  viewcustomfiles() {
    const modalElement = document.getElementById('customfieldsmodal');

    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  rowselected(e: any) {
    if (e !== null) {
      this.itemSelected = this.data.find((item: any) => item.id === e.id);
      if (typeof this.itemSelected.customfields === 'string') {
        this.itemSelected.customfields = JSON.parse(
          this.itemSelected.customfields || '[]'
        );
      } else if (!Array.isArray(this.itemSelected.customfields)) {
        this.itemSelected.customfields = [];
      }
    } else {
      this.itemSelected = null;
    }
  }

  edit() {
    if (this.itemSelected) {
      this.itemdata = this.data.find((d: any) => d.id === this.itemSelected.id);
      this.openmodal();
    } else {
      alert('Seleccione un item');
    }
  }
  new() {
    this.itemdata = {
      id: null,
      category: '',
      clasification: '',
      group: '',
      subgroup: '',
      name: '',
      price: null,
      amount: null,
      cost: null,
      description: '',
      typeitem: 2,
      taxes: '',
      state: 1,
      customfields: [],
    };
    this.openmodal();
  }
  openmodal() {
    const modalElement = document.getElementById('itemmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
  closemodal() {
    const modalElement = document.getElementById('itemmodal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }

  delete() {
    if (this.itemSelected) {
      Swal.fire({
        title: 'Desea eliminar este item?',
        text: 'se eliminara y no lo podra recuperarlo',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'si procesar',
      }).then((result) => {
        if (result.isConfirmed) {
          this.itemS.delete(this.itemSelected.id).subscribe((e: any) => {
            this.GetItems({
              all: this.all,
              page: this.page,
              search: this.scherch,
            });
          });
        }
      });
    } else {
      alert('Seleccione un item');
    }
  }
  handleFileInput(event: any): void {
    this.archivoSeleccionado = event.target.files[0];
    Swal.fire({
      title: 'Desea procesar el archivo?',
      text: 'se crearan los items con la informacion del archivo ',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'si procesar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.procesarArchivo();
      }
    });
  }

  print() {
    this.excelService.exportToExcel(this.datatable, 'items');
  }

  procesarArchivo(): void {
    if (this.archivoSeleccionado) {
      const reader: FileReader = new FileReader();
      reader.onload = (e: any) => {
        const data = e.target.result;
        const datosprocesados = this.excelService.processExcel(data, [
          'category',
          'clasification',
          'group',
          'subgroup',
          'name',
          'price',
          'amount',
          'cost',
          'description',
          'servicio',
          'iva',
        ]);
        const invalidRows = datosprocesados.invalidRows;
        const validRows = datosprocesados.validRows;
        this.itemS.importExel({ items: validRows }).subscribe({
          next: (value) => {
            this.GetItems({
              all: this.all,
              page: this.page,
              search: this.scherch,
            });
            if (invalidRows.length > 0) {
              const htmlContent = invalidRows
                .map((row: any) => {
                  return (
                    '<p>' +
                    Object.entries(row)
                      .map(([key, value]) => `${key}: ${value ?? ''}`)
                      .join(' | ') +
                    '</p>'
                  );
                })
                .join('');

              Swal.fire({
                title: 'Estos items no seran procesados',
                text: 'estos items no seran procesados',

                html: htmlContent,
                icon: 'warning',
                width: '600px',
                confirmButtonText: 'Cerrar',
              });
            } else {
              Swal.fire({
                title: 'Todos los registros son válidos',
                icon: 'success',
                timer: 1500,
                showConfirmButton: false,
              });
            }
          },
          error: (err) => {
            console.error(err);
            Swal.fire({
              title: 'Error al procesar el archivo',
              text: 'Ocurrió un error al procesar el archivo. Por favor, inténtelo de nuevo.',
              icon: 'error',
              confirmButtonText: 'Cerrar',
            });
          },
        });
      };

      reader.readAsBinaryString(this.archivoSeleccionado);
    } else {
    }
  }
}
