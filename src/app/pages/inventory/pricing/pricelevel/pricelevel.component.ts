import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { TableComponent } from '../../../../shared/components/table/table.component';
import { ActionToolBarComponent } from '../../../../shared/components/action-tool-bar/action-tool-bar.component';
import { CreatepricelevelComponent } from './createpricelevel/createpricelevel.component';
import * as bootstrap from 'bootstrap';
import { PricingService } from '../../../../services/pricing.service';
import Swal from 'sweetalert2';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { GroupModel } from '../../../../models/group.model';
@Component({
  selector: 'app-pricelevel',
  standalone: true,
  imports: [
    ActionToolBarComponent,
    CreatepricelevelComponent,
    TableComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './pricelevel.component.html',
  styleUrl: './pricelevel.component.css',
})
export class PricelevelComponent implements OnInit {
  private pricingS = inject(PricingService);
  groupForm: FormGroup;
  grupos: GroupModel[] = [];

  constructor(private fb: FormBuilder) {
    this.groupForm = this.fb.group({
      aplicap: [true, Validators.required],
      value: ['', Validators.required],
    });
  }

  data: any = [];
  @Output() Aplicarprecio = new EventEmitter<any>();

  ngOnInit(): void {
    this.pricingS.getpricelevels().subscribe((data: any) => {
      this.data = data;
    });
  }
  formSubmit($event: any) {
    this.pricingS.createpricelevel($event).subscribe((data) => {
      this.data.push(data);
      var myModalEl = document.getElementById('pricelevelmodal');
      var modal = bootstrap.Modal.getInstance(myModalEl!);
      modal?.hide();
    });
  }
  openmodal() {
    var myModal = new bootstrap.Modal(
      document.getElementById('pricelevelmodal')!,
      {
        keyboard: false,
      }
    );
    myModal.show();
  }
  dataselected: any = null;
  new() {
    this.dataselected = { id: null, description: '', type: 1, cuantity: 0, value: 0, dateinit: null, dateend: null, state: 1 };
    this.openmodal();
  }
  delete() {
    if (this.selectedrows.length < 1) {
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
          const deletePromises = this.selectedrows.map((row: any) =>
            this.pricingS.deletepricelevel(row.id).toPromise()
          );
          Promise.all(deletePromises)
            .then(() => {
              // Filtrar los datos locales para eliminar los registros eliminados
              const idsToDelete = this.selectedrows.map((row: any) => row.id);
              this.data = this.data.filter((item: any) => !idsToDelete.includes(item.id));
              this.selectedrows = [];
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
  edit() {
    this.dataselected = this.selectedrows[0];
    if (this.selectedrows.length != 1) {
      this.dataselected = this.selectedrows[0];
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

  selectedrows: any = [];

  aplicarprecio(event: any) {
    this.selectedrows = event;
  }
currentIndex = 0;          // índice para recorrer selectedrows
processedRows: any[] = []; // acá guardamos los resultados

aplicar() {
  if (this.selectedrows.length === 0) {
    Swal.fire({
      icon: 'error',
      title: 'Seleccione al menos un nivel de precio para aplicar',
      showConfirmButton: false,
      timer: 1500,
    });
    return;
  };

  this.currentIndex = 0;
  this.processedRows = [];

  this.openmodaloptions(this.selectedrows[this.currentIndex]);
}
title:string =''
openmodaloptions(row: any) {
  this.title = `Configurando nivel de precio: ${row.description} (Tipo: ${row.type})`;

  this.groupForm.reset({
    aplicap: true,
    value: (row.type === 3 || row.type === 4) ? row.value || '' : ''
  });

  const valueControl = this.groupForm.get('value');

  if (!valueControl) return;

  if (parseInt(row.type) === 3) {
    valueControl.enable();
    valueControl.setValidators([Validators.required]);
  } else if (parseInt(row.type) === 4) {
    valueControl.enable();
    valueControl.clearValidators(); // No requerido
  } else {
    valueControl.disable();
    valueControl.clearValidators();
  }

  valueControl.updateValueAndValidity();

  // Abrir modal
  const modal = new bootstrap.Modal(
    document.getElementById('priceleveloptionsmodal')!,
    { keyboard: false }
  );
  modal.show();
}


onSubmit() {
  const payload = {
    ...this.selectedrows[this.currentIndex],
    ...this.groupForm.getRawValue(),
  };
  this.processedRows.push(payload);

  const modalEl = document.getElementById('priceleveloptionsmodal')!;
  const modal = bootstrap.Modal.getInstance(modalEl)!;
  modal.hide();

  this.currentIndex++;
  if (this.currentIndex < this.selectedrows.length) {
    setTimeout(() => this.openmodaloptions(this.selectedrows[this.currentIndex]), 300);
  } else {
    console.log('Resultados finales:', this.processedRows);
    this.Aplicarprecio.emit(this.processedRows);
  }
}

  
}
