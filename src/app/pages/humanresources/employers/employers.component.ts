import { Component, inject, OnInit } from '@angular/core';
import { EmployerService } from '../../../services/employer.service';
import { TableComponent } from '../../../shared/components/table/table.component';
import { ActionToolBarComponent } from '../../../shared/components/action-tool-bar/action-tool-bar.component';
import * as bootstrap from 'bootstrap';
import { CreateemployersComponent } from './createemployers/createemployers.component';
import { ViewCustomFilesComponent } from '../../inventory/items/view-custom-files/view-custom-files.component';
import { MatIcon } from '@angular/material/icon';
import Swal from 'sweetalert2';
import { TemplateitemsService } from '../../../services/templateitems.service';
import { get } from 'http';
import { ExelService } from '../../../services/exel.service';
@Component({
  selector: 'app-employers',
  standalone: true,
  imports: [
    TableComponent,
    ActionToolBarComponent,
    CreateemployersComponent,
    ViewCustomFilesComponent,
    MatIcon,
  ],
  templateUrl: './employers.component.html',
  styleUrl: './employers.component.css',
})
export class EmployersComponent implements OnInit {
  private employerService = inject(EmployerService);
  private templateS = inject(TemplateitemsService);
  private excelService = inject(ExelService);
  employeds: any[] = [];
  datap: any[] = [];
  itemselected: any;
  dataitems: any[] = [];
  dataitem: any;

  //busqueda
  lastPage: number = 1;
  page: number = 1;
  search: string = '';
  all: boolean = false;

  ngOnInit(): void {
    this.templateS.getall('employers').subscribe((e: any) => {
      if (e[0]) {
        this.datap = JSON.parse(e[0].customfields);
      }
    });
    this.getemployers();
  }
  All(){
    this.all = !this.all;
    this.page=1;
    this.getemployers();
  }
  siguiente(e:any){
    this.page = e;
    this.getemployers();
  }
  anterior(e:any){
    this.page = e;
    this.getemployers();
  }
  buscar(e:any){
    this.search = e;
    this.page=1;
    this.getemployers();
  }

  getemployers() {
    this.employerService.getEmployers(this.all,this.page, this.search).subscribe((data:any) => {
      this.lastPage = data.last_page;
      this.page = data.current_page;
      this.employeds = data.data;
      this.dataitems = this.employeds.map((item: any) => {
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
          id: item.id,
          image: item.photo,
          name: item.name,
          lastname: item.lastname,
          typeid: item.typeid?.name,
          identification: item.idnumber,
          email: item.email,
          address: item.address,
          city: item.city?.name,
          province: item.city?.state.name,
          country: item.city?.state.country.name,
          departament: item.departament.name,
          dateregister: item.dateregister,
          dateexit: item.dateexit,
          phones: item.phones.map((p: any) => p.number).join(', '),
          profession: item.profession?.description,
          leveleducation: item.leveleducation?.description,
          birthdate: item.birthdate,
          state: item.state === 1 ? 'Activo' : 'Inactivo',

          ...datapObj,
        };
      });
    });
  }

  rowclicked(e: any) {
    this.employeds.find((item) => {
      if (item.id === e?.id) {
        this.itemselected = item;
        return item;
      }
      return null;
    });
  }
  delete() {
    if (!this.itemselected) {
      Swal.fire('Seleccione un registro', '', 'info');
      return;
    }
    Swal.fire({
      title: '¿Estás seguro?',
      text: '¡No podrás revertir esto!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
      confirmButtonText: 'Sí, eliminarlo!',
    }).then((result) => {
      if (result.isConfirmed) {
        this.employerService.deleteemployer(this.itemselected.id).subscribe({
          next: () => {
            this.ngOnInit();
            this.itemselected = null;
            Swal.fire(
              '¡Eliminado!',
              'El registro ha sido eliminado.',
              'success'
            );
          },
          error: (err: Error) => {
            console.error(err);
            Swal.fire(
              'Error',
              'Hubo un problema al eliminar el registro.',
              'error'
            );
          },
        });
      }
    });
  }

  new() {
    this.dataitem = {};
    this.openmodalemployer();
  }
  edit() {
    if (this.itemselected) {
      this.dataitem = this.itemselected;
      this.openmodalemployer();
    } else {
      Swal.fire('Seleccione un registro', '', 'info');
    }
  }
archivoSeleccionado: File | undefined;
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
  procesarArchivo(): void {
      if (this.archivoSeleccionado) {
        const reader: FileReader = new FileReader();
        reader.onload = (e: any) => {
          const data = e.target.result;
          const datosprocesados = this.excelService.processExcel(data, [
            'typeid',
            'idnumber',
            'name',
            'lastname',
            'email',
            'address',
            'country',
            'province',
            'city',
            'departament',
            'profession',
            'leveleducation',
            'birthdate',
            'startdate',
            'enddate'

          ]);
          const invalidRows = datosprocesados.invalidRows;
          const validRows = datosprocesados.validRows.map((c: any) => ({
            ...c,
            idnumber: String(c.idnumber ?? '') 
          }));
          console.log({ validRows, invalidRows });
 if( validRows.length>0){

   this.employerService.importarExel({ empleyores: validRows }).subscribe({
     next: (value) => {
       this.getemployers(
         
       );
       console.log(value);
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
  console.error('Error completo:', err);
  
  let errorContent: string;
  let errorTitle = 'Error al procesar el archivo';
  
  if (err.error && err.error.errors) {
    const errors = err.error.errors;
    errorTitle = 'Errores de validación';
    errorContent = `
      <div style="text-align: left; max-height: 300px; overflow-y: auto;">
        <ul style="padding-left: 20px;">
          ${Object.keys(errors).map(key => 
            errors[key].map((message: string) => 
              `<li><strong>${key}:</strong> ${message}</li>`
            ).join('')
          ).join('')}
        </ul>
      </div>
    `;
  } else {
    errorContent = err.error?.message || 'Ocurrió un error al procesar el archivo.';
  }
  
  Swal.fire({
    title: errorTitle,
    html: errorContent,
    icon: 'error',
    confirmButtonText: 'Cerrar',
    width: '600px'
  });
}
   });
 }else{
    Swal.fire({
      title: 'Error',
      text: 'El archivo seleccionado no es válido.',
      icon: 'error',
      confirmButtonText: 'Cerrar',
    });
 }
        };
  
        reader.readAsBinaryString(this.archivoSeleccionado);
      } else {
      }
    }


  viewcustomfiles() {
    const modalElement = document.getElementById('customfieldsmodal');

    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }

  openmodalemployer() {
    const modalElement = document.getElementById('employermodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
  closemodalemployer() {
    const modalElement = document.getElementById('employermodal');
    if (modalElement) {
      const modal = bootstrap.Modal.getInstance(modalElement);
      if (modal) {
        modal.hide();
      }
    }
  }
  createemployers(e: any) {
    this.closemodalemployer();
    this.ngOnInit();
  }
}
