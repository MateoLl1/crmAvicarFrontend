import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TableComponent } from "../../../../shared/components/table/table.component";
import { PricingService } from '../../../../services/pricing.service';
import { CdkTableModule } from "@angular/cdk/table";
import { ActionToolBarComponent } from "../../../../shared/components/action-tool-bar/action-tool-bar.component";
import * as bootstrap from "bootstrap";
import Swal from 'sweetalert2';
import { MatIcon } from "@angular/material/icon";
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GroupModel } from '../../../../models/group.model';
@Component({
  selector: 'app-editpricing',
  standalone: true,
  imports: [TableComponent, CdkTableModule, MatIcon,ReactiveFormsModule],
  templateUrl: './editpricing.component.html',
  styleUrl: './editpricing.component.css'
})
export class EditpricingComponent {
  private fb = inject(FormBuilder);

 @Output() actualizar = new EventEmitter<any>();
   groupForm: FormGroup;
    grupos: GroupModel[] = [];
  
    constructor() {
      this.groupForm = this.fb.group({
        id: ['',Validators.required],
        aplicap: [true, Validators.required],
        value: ['', ],
      });
    }
  
  private pricingS = inject(PricingService);
  data: any = [];
  discountdata: any = [];
  @Input() item: any = null;
  @Input() editable: any = true;

  ngOnInit(): void {
    
 if(!this.item) return; 
this.pricingS.getdiscountitem(this.item?.id).subscribe((e: any) => {
    this.discountdata = e.map((e:any)=>{
 return {
   id: e.id   ,
   desccipcion:e.discount.description,	
   type:e.discount.type,
   code:e.discount.code,	  
   percent:e.discount.percent,	
   dateinit:e.discount.dateinit,	
   dateend:e.discount.dateend,      
}})} )
      

    this.pricingS.getpriceitem(this.item?.id).subscribe((e: any) => {
    this.data =  e.map((e:any)=>{
 return {
   id: e.id   ,
   desccipcion:e.pricelevel.description,	
   aplica:e.aplicap,
   valor:e.value,
   type:e.pricelevel.type,
   cuantity:e.pricelevel.cuantity,	
   dateinit:e.pricelevel.dateinit,	
   dateend:e.pricelevel.dateend,	


 }
      })
     
    });
  }
  ngOnChanges(): void {
    if (this.item) {
      this.ngOnInit()
    }
  }

 levelselected:any = null;
  nivelclickerow(e:any){
    this.levelselected = e;

 
  }
  discountselected:any = null;
  discountclickrow(e:any){
    this.discountselected = e;
  }
  discountdelete(){
    if(!this.discountselected) {
      Swal.fire('Seleccione un descuento');
    }else{
      Swal.fire({
        title: '¿Estás seguro?',
        text: 'No podrás deshacer esta acción',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.pricingS.deletediscountitem(this.discountselected.id).subscribe(() => {
            this.ngOnInit()
            Swal.fire('Eliminado', 'El descuento ha sido eliminado', 'success');
          });
        }
      });
    }
  }
  nivelclickdelete(){
    if(!this.levelselected) {
      Swal.fire('Seleccione un nivel de precio');
      
    
    }else{
      Swal.fire({
        title: '¿Estás seguro?',
        text: 'No podrás deshacer esta acción',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
      }).then((result) => {
        if (result.isConfirmed) {
          this.pricingS.deleteitempricelevel(this.levelselected.id).subscribe(() => {
            this.ngOnInit()
            Swal.fire('Eliminado', 'El nivel de precio ha sido eliminado', 'success');
            this.actualizar.emit()
          }); 
        }
      });
    }
  }
 openeditpricingitemmodal() {
  if(!this.levelselected) {
    Swal.fire('Seleccione un nivel de precio');
    return;
  }
    this.groupForm.reset({
      id: this.levelselected.id,
      aplicap: this.levelselected.aplica,
      value: this.levelselected.valor,
    });
    this.groupForm.patchValue({
      id: this.levelselected.id,
      aplicap: this.levelselected.aplica,
      value: this.levelselected.valor,
    });
    var myModal = new bootstrap.Modal(
      document.getElementById('editpriceleveloptionsmodal')!,
      {
        keyboard: false,
      }
    );
    myModal.show();
  }
  onSubmit(){
    if (this.groupForm.invalid) {
      Swal.fire('Formulario inválido', 'Por favor, complete todos los campos requeridos.', 'error');
      return;
    }
    const formValue = this.groupForm.value;
    const payload = {
      id: formValue.id,
      aplicap: formValue.aplicap,
      value: formValue.value,
      iditems: this.item.id
    };
    console.log(payload);
    this.pricingS.createpricelevelitem(payload).subscribe({
      next: (response) => {
        console.log('Respuesta del servidor:', response);
        this.ngOnInit();
        var myModalEl = document.getElementById('editpriceleveloptionsmodal');
        var modal = bootstrap.Modal.getInstance(myModalEl!); 
        modal?.hide();
        this.actualizar.emit()
        Swal.fire('Éxito', 'Nivel de precio actualizado correctamente.', 'success');
      },
      error: (error) => {
        console.error('Error al enviar los datos:', error);
        Swal.fire('Error', 'Hubo un problema al actualizar el nivel de precio.', 'error');
      }
    });
  }

  openmodalshoweditpricingitem() {
    var myModal = new bootstrap.Modal(
      document.getElementById('editpricingmodalLabel')!,
      {
        keyboard: false,
      }
    );
    myModal.show();
  }

}
