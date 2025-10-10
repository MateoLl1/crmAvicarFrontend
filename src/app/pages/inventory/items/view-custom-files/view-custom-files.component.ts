import { Component, inject, Input, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { MatIcon } from "@angular/material/icon";
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TemplateitemsService } from '../../../../services/templateitems.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-view-custom-files',
  standalone: true,
  imports: [MatIcon , ReactiveFormsModule],
  templateUrl: './view-custom-files.component.html',
  styleUrl: './view-custom-files.component.css'
})
export class ViewCustomFilesComponent implements OnInit, OnChanges {
  @Input() description: string = 'items';

  private templateiS = inject(TemplateitemsService);

  productForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.productForm = this.fb.group({
      id: [null],
      description: ['', Validators.required], 
      customFields: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['description'] && !changes['description'].firstChange) {
      // cuando cambia el input, actualizo el form
      this.productForm.patchValue({ description: this.description });
      this.loadData();
    }
  }

  loadData() {
    this.templateiS.getall(this.description).subscribe((res: any) => {
      const data = res[0];
      if(data){

        this.productForm.patchValue({
          id: data.id,
          description: data.description || this.description, 
        });
      }

      this.customFields.clear();
      if (data?.customfields) {
        const fields = JSON.parse(data.customfields);
        fields.forEach((f: any) => this.addCustomField(f));
      }
    });
  }

  get customFields() {
    return this.productForm.get('customFields') as FormArray;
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
    localStorage.removeItem(`columnOrder_${this.description}`);
    localStorage.removeItem(`hiddenColumns_${this.description}`);
    this.productForm.patchValue({
      description: this.description || 'items', 
    });

    if (this.productForm.valid) {
      this.templateiS.create(this.productForm.value).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'Datos creados correctamente',
            text: 'Datos creados',
            showConfirmButton: false,
            timer: 1500,
          });
          window.location.reload();
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error al crear los datos',
          });
        },
      });
    }
  }
}
