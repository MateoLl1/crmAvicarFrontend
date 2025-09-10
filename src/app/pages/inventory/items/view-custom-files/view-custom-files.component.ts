import { Component, inject, Input, OnInit } from '@angular/core';
import { TableComponent } from "../../../../shared/components/table/table.component";
import { MatIcon } from "@angular/material/icon";
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TemplateitemsService } from '../../../../services/templateitems.service';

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
    const data = res[0]; // suponiendo que solo quieres el primero

    // Cargar id y description
    this.productForm.patchValue({
      id: data.id,
      description: data.description
    });

    // Resetear el FormArray para evitar duplicados
    this.customFields.clear();

    // customfields viene como string → parseamos
    const fields = JSON.parse(data.customfields);

    // agregamos uno por uno al FormArray
    fields.forEach((f: any) => this.addCustomField(f));

    console.log('Formulario cargado:', this.productForm.value);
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
    alert('Datos creados correctamente');
  },
  error(err) {
    alert('Error al crear los datos');
  },
 });
    console.log(' Datos a enviar:', this.productForm.value);}}
}
