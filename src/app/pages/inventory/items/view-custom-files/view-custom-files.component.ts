import { Component, inject, Input, OnInit } from '@angular/core';
import { MatIcon } from "@angular/material/icon";
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TemplateitemsService } from '../../../../services/templateitems.service';
import Swal from 'sweetalert2';
import * as bootstrap from 'bootstrap';


@Component({
  selector: 'app-view-custom-files',
  standalone: true,
  imports: [MatIcon , ReactiveFormsModule],
  templateUrl: './view-custom-files.component.html',
  styleUrl: './view-custom-files.component.css'
})
export class ViewCustomFilesComponent implements OnInit {

 ngOnInit(): void {
  this.templateiS.getall().subscribe((res:any) => {
    const data = res[0]; 

    this.productForm.patchValue({
      id: data.id ,
      description: data.description,
    });

    this.customFields.clear();
if (data?.customfields){
  const fields = JSON.parse(data.customfields);
  fields.forEach((f: any) => this.addCustomField(f));
} 
  


  });
}

  private templateiS =  inject(TemplateitemsService)
    productForm: FormGroup;
  
  get customFields() {
    return this.productForm.get('customFields') as FormArray;
  }
  constructor(private fb: FormBuilder) {
    this.productForm = this.fb.group({
      id: [null],
      description: ['items'],
      customFields: this.fb.array([]),
    });
  }
   removeCustomField(index: number) {
    this.customFields.removeAt(index);
  }

    addCustomField(fieldData: any = null) {
      const field = this.fb.group({
        label: [fieldData?.label || '', Validators.required],
        type: [fieldData?.type || 'text', Validators.required],
        required: [fieldData?.required || false],
      });
      this.customFields.push(field);
    }
    onSubmit() {
  if (this.productForm.valid) {
 this.templateiS.create(this.productForm.value).subscribe({
  next(value) {
    Swal.fire({
      icon: 'success',
      title: 'Datos creados correctamente',
       text: 'Datos creados ',
      showConfirmButton: false,
      timer: 1500,

    } ).then(() => {
      window.location.reload();
    })
  },
  error(err) {
    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'Error al crear los datos',
    });
  },
 });
  }}
}
