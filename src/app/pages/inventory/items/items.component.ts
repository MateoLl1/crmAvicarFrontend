import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { CreateitemComponent } from "./createitem/createitem.component";
import * as bootstrap from 'bootstrap';
import { ItemsService } from '../../../services/items.service';
import { MatIcon } from "@angular/material/icon";
import { ViewCustomFilesComponent } from "./view-custom-files/view-custom-files.component";
import { json } from 'stream/consumers';
import { ExelService } from '../../../services/exel.service';
import { TemplateitemsService } from '../../../services/templateitems.service';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [
    TableComponent,
    ActionToolBarComponent,
    CreateitemComponent,
    MatIcon,
    ViewCustomFilesComponent,
  ],
  templateUrl: './items.component.html',
  styleUrl: './items.component.css',
})
export class ItemsComponent implements OnInit {
 private itemS = inject(ItemsService);
  private excelService = inject(ExelService);
    private templateS = inject(TemplateitemsService);
  
  archivoSeleccionado: File | undefined;
  listadoCreaciones: any[] = [];
  listadoRechazados: any[] = [];

  itemSelected: any = null;
  datatable: any = [];
  all = false;
  page = 1;
  endpage = 1;
  scherch = '';
  datap = [
  
]

  data: any = [];
  isProcessing = false;
  errorMessage = '';
  successMessage = '';


  ngOnInit(): void {
    this.templateS.getall().subscribe((e: any) => {
      this.datap = JSON.parse(e[0].customfields);
      console.log(this.datap);
    })
  
    this.GetItems({ all: this.all });
  }

  GetItems({
    all = false,
    page = 1,
    search = '',
  }: {
    all?: boolean;
    page?: number;
    search?: string;
  }) {
    this.itemS.getAll({ all, page, search }).subscribe((e: any) => {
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

  const raw = item.customfields ?? item.files ?? item.customFields ?? [];
  let customArray: any[] = [];

  if (!raw) {
    customArray = [];
  } else if (Array.isArray(raw)) {
    customArray = raw;
  } else if (typeof raw === "string") {
    try {
      customArray = JSON.parse(raw);
      if (!Array.isArray(customArray)) {
        customArray = Object.keys(customArray).map(k => {
          const v = (customArray as any)[k];
          return (typeof v === "object" && ("label" in v || "value" in v))
            ? { label: v.label ?? k, value: v.value ?? null }
            : { label: k, value: v };
        });
      }
    } catch (e) {
      console.warn("customfields JSON parse failed:", e);
      customArray = [];
    }
  } else if (typeof raw === "object") {
    customArray = Object.keys(raw).map(k => {
      const v = (raw as any)[k];
      if (v && typeof v === "object") {
        if ("label" in v && "value" in v) return v;
        if ("value" in v) return { label: k, value: v.value };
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
    const value = (cf.value ?? cf.description) ?? '';

    if (!label) return;
    if (Object.prototype.hasOwnProperty.call(datapObj, label)) {
      datapObj[label] = value;
    }
  });

  return {
    category: item.category?.description ?? null,
    clasification: item.subgroup?.group?.clasification?.description ?? null,
    group: item.subgroup?.group?.description ?? null,
    subgroup: item.subgroup?.description ?? null,
    id: item.id ?? null,
    name: item.name ?? null,
    price: item.price ?? null,
    amount: item.amount ?? null,
    description: item.description ?? null,
    state: item.state === 1 ? "Activo" : "Inactivo",
    tasa: item.taxes?.description ?? null,
    costo: item.costo ?? null,
    ...datapObj
  };
});

      this.page = e.current_page;
      this.endpage = e.last_page;
    });
  }
  buscar(event: any) {
    this.GetItems({ search: event });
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
    
    if(modalElement){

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
      this.openmodal();
    } else {
      alert('Seleccione un item');
    }
  }
  new() {
    this.itemSelected = null;
    this.openmodal();
  }
  openmodal() {
    const modalElement = document.getElementById('itemmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  delete() {
    if (this.itemSelected) {
      this.itemS.delete(this.itemSelected.id).subscribe((e: any) => {
        this.GetItems({ all: this.all, page: this.page, search: this.scherch });
      });
    } else {
      alert('Seleccione un item');
    }
  }
  handleFileInput(event: any): void {
    this.archivoSeleccionado = event.target.files[0];
    this.procesarArchivo();
  }

  procesarArchivo(): void {
    if (this.archivoSeleccionado) {
      const reader: FileReader = new FileReader();
      reader.onload = (e: any) => {
        const data = e.target.result;
        const datosprocesados = this.excelService.processExcel(data);
        console.log(datosprocesados);
        datosprocesados.map((item: any) => {





          
        })
        alert(datosprocesados?.datos[0].grupo);
      };

      reader.readAsBinaryString(this.archivoSeleccionado);
    } else {
    }
  }

  
}
