import { Component, inject, OnInit } from '@angular/core';
import { SelecfilterComponent } from "../../../shared/components/selecfilter/selecfilter.component";
import { MatIcon } from "@angular/material/icon";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";

import * as bootstrap from 'bootstrap';
import { ViewCustomFilesComponent } from "../../inventory/items/view-custom-files/view-custom-files.component";
import { TableComponent } from "../../../shared/components/table/table.component";
import { CreatecustomerComponent } from "./createcustomer/createcustomer.component";
import { CustomersService } from '../../../services/customers.service';
import { TemplateitemsService } from '../../../services/templateitems.service';
import Swal from 'sweetalert2';
import { ExelService } from '../../../services/exel.service';
@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [ MatIcon, ActionToolBarComponent, ViewCustomFilesComponent, TableComponent, CreatecustomerComponent],
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.css'
})
export class CustomerComponent  implements OnInit {
private customerS = inject(CustomersService)
private templateS = inject(TemplateitemsService)
private excelService = inject(ExelService)
data: any[] = [];
datatable: any[] = [];
itemSelected: any = null;
itemdata: any = null;
 datap = [];
 all = false;
  page = 1
  endpage = 1
  search = ''
  ngOnInit(): void {
      this.templateS.getall('customers').subscribe((e: any) => {
      if(e[0]){

        this.datap = JSON.parse(e[0].customfields);
      }
    });
 
        this.get()        

}
All(){
  this.all = !this.all;
  this.get()
}
buscar(e:any){
  this.search = e;
  this.page = 1;
  this.get()
}
siguiente(){
  this.page = this.page + 1;
  this.get()
}
anterior(){
  if(this.page > 1){
    this.page = this.page - 1;
    this.get()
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
            'idnumber',
            'name',
            'lastname',
            'email',
            'address',
            'city',
            'country',
            'province',
            'zipcode',
            'description',

          ]);
          const invalidRows = datosprocesados.invalidRows;
          const validRows = datosprocesados.validRows.map((c: any) => ({
            ...c,
            idnumber: String(c.idnumber ?? '') 
          }));
          console.log({ validRows, invalidRows });

          this.customerS.importarExel({ customers: validRows }).subscribe({
            next: (value) => {
              this.get(
                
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
              console.error(err);
              Swal.fire({
                title: 'Error al procesar el archivo',
                text: 'Ocurrió un error al procesar el archivo. Por favor, inténtelo de nuevo.',
                icon: 'error',
                confirmButtonText: 'Cerrar',
              });
            }
          });
        };
  
        reader.readAsBinaryString(this.archivoSeleccionado);
      } else {
      }
    }

get(){
   this.customerS.getcustomers({all: this.all, page: this.page, search: this.search}).subscribe((res:any) => {
    this.data = res.data;
      this.page = res.current_page;
        this.endpage = res.last_page;
 this.datatable = this.data.map((item: any) => {
          const datapObj = (this.datap || []).reduce((acc: any, d: any) => {
            acc[d.label] = null;
            return acc;
          }, {} as Record<string, any>);

          const raw =
            item.custom_fields ?? item.files ?? item.customFields ?? [];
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
          const telefonos = item.phones
  .map((p: any) => `${p.code} ${p.number}`) .join(', ');
  console.log(telefonos);

          return {
           
           id: item.id,
           idnumber: item.idnumber || '',
        name: item.name,
        lastname: item.lastname,
        email: item.email,
        address: item.address,
        phones: telefonos,
        city: item.city ? item.city.name : 'N/A',
        state: item.city && item.city.state ? item.city.state.name : 'N/A',
        country: item.city && item.city.state && item.city.state.country ? item.city.state.country.name : 'N/A',
        desciption: item.description || '',
        zipcode: item.zipcode,
        status: item.state === 1 ? 'Active' : 'Inactive',
            
        ...datapObj,
          };
        });
       

    });
    
}
 new(){
   this.itemdata = {
      id: null,
      name: '',
      lastname: '',
      email: '',
      address: '',
      idcity: '',
      phone: '',
      phonecode: '+593',
      zipcode: '',
      idnumber: '',
      state: 1,
      country: '',
      province: '',
      city: '',
      customfields: []
   };
   this.openCreateCustomer()
 }
 edit(){
   if(this.itemSelected){
     this.itemdata = this.data.find((d:any) => d.id === this.itemSelected.id);
      console.log( this.itemdata);
     this.openCreateCustomer()
   }else{
      Swal.fire({
  icon: 'warning',
  title: 'No item selected',
  text: 'Please select an item to edit.',
  showConfirmButton: false,
  timer: 1500,
});
   }
 }
 viewcustomfiles() {
    const modalElement = document.getElementById('customfieldsmodal');

    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
    
  }

  onRowClicked(row: any) {
    this.itemSelected = row;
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

  onFormSubmit(data: any) {
       this.itemdata = {
      id: null,
      name: '',
      lastname: '',
      email: '',
      address: '',
      idcity: '',
      phone: '',
      phonecode: '+593',
      zipcode: '',
      idnumber: '',
      state: 1,
      country: '',
      province: '',
      city: '',
      customfields: []
   };
    this.closeCreateCustomer();
    this.get();
  }
  delete(){
    if(this.itemSelected){
      Swal.fire({
        title: 'Are you sure?',
        text: "You won't be able to revert this!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      }).then((result:any) => {
        if (result.isConfirmed) {
          this.customerS.delete(this.itemSelected.id).subscribe((res:any) => {
            Swal.fire(
              'Deleted!',
              'Your file has been deleted.',
              'success'
            )
            this.get()
          })
         
        }
      })
    }
  }

}
