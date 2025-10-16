import { Component, Input, inject, OnChanges, OnInit, SimpleChanges, EventEmitter, Output } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SubGroupService } from '../../../../services/sub-group.service';
import { ItemsService } from '../../../../services/items.service';
import { TaxService } from '../../../../services/tax.service';
import { ItemcategoryService } from '../../../../services/itemcategory.service';
import { TemplateitemsService } from '../../../../services/templateitems.service';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-createitem',
  standalone: true,
  imports: [ReactiveFormsModule, ],
  templateUrl: './createitem.component.html',
  styleUrls: ['./createitem.component.css']
})
export class CreateitemComponent implements OnInit, OnChanges {

  @Input() itemData: any | null = null; 
  @Output() formSubmit = new EventEmitter<any>();

  productForm: FormGroup;
  subGroups: any[] = [];
  taxes: any[] = [];
  itemCategory: any;
  templates: any[] = []; 
   previewUrl: string | ArrayBuffer | null = null;
selectedFile: File | null = null;

  private subGS = inject(SubGroupService);
  private itemsS = inject(ItemsService);
  private taxesS = inject(TaxService);
  private categoryS = inject(ItemcategoryService);
  private templateS = inject(TemplateitemsService);

  constructor(private fb: FormBuilder) {
    this.productForm = this.fb.group({
      id: [null],
      name: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      amount: [1, [Validators.required, Validators.min(1)]],
      description: [''],
      state: [1],
      typeitem: [1, Validators.required],
      costo: [0, [Validators.min(0)]],
      idsubgroup: ['', Validators.required],
      customFields: this.fb.array([]),
      idtaxes: ['', Validators.required],
      idcategory: [''],
      photo: [null],
    });
  }

  ngOnInit(): void {
    this.subGS.getAll({ all: true }).subscribe(res => this.subGroups = res);

    this.taxesS.getAll({ all: true }).subscribe((res:any) => this.taxes = res);

    this.categoryS.getall().subscribe(res => this.itemCategory = res);

    this.templateS.getall("items").subscribe((res: any) => {
      this.templates = [];

      res.forEach((t: { customfields: string; }) => {
        if (t.customfields) {
          const fields = JSON.parse(t.customfields);
          fields.forEach((f: any) => {
            this.templates.push({
              label: f.label,
              type: f.type,
              required: f.required
            });
          });
        }
      });

      if (!this.itemData || !this.itemData.id) {
        this.initCustomFields();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['itemData'] && this.itemData) {
      this.setFormData(this.itemData);
      console.log(this.itemData);
    }
  }

  get customFields() {
    return this.productForm.get('customFields') as FormArray;
  }

  addCustomField(fieldData: any = null) {
    const field = this.fb.group({
      label: [fieldData?.label || '', Validators.required],
      type: [fieldData?.type || 'text', Validators.required ],
       required: [{ value: fieldData?.required || false, disabled: true }],
      value: [fieldData?.value || '',fieldData?.required ? Validators.required : []] 
    });
    this.customFields.push(field);
  }


  initCustomFields() {
    this.customFields.clear();
    this.templates.forEach(template => {
      this.addCustomField({ ...template, value: '' });
    });
  }

  // Configura los datos del formulario (para edición)
  setFormData(data: any) {
    this.productForm.reset({
      id: null,
      name: '',
      price: 0,
      amount: 1,
      description: '',
      state: 1,
      costo: 0,
      idsubgroup: '',
      idtaxes: '',
      idcategory: ''
    });

    this.customFields.clear();

   

    this.productForm.patchValue({
      id: data.id || null,
      name: data.name || '',
      
      price: data.price || 0,
      amount: data.amount || 1,
      description: data.description || '',
      state: data.state || 1,
      costo: data.costo || 0,
      idsubgroup: data.subgroup?.id || '',
      idtaxes: data.taxes?.id || '',
      idcategory: data.category?.id || '',
      typeitem: data.typeitem ,
    });

    const itemFields = data.customfields || []; 

    this.templates.forEach(template => {
      const match = itemFields.find((cf: any) => cf.label === template.label);
      this.addCustomField({
        ...template,
        value: match ? match.value : '' 
      });
    });
  }

  onFileSelected(event: any) {
  const file: File = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const img = new Image();
      img.src = e.target.result;

      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 400; // tamaño
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        if (!ctx) return;

        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

        canvas.toBlob((blob) => {
          if (blob) {
            this.selectedFile = new File([blob], file.name, { type: 'image/webp' });

            
            const previewReader = new FileReader();
            previewReader.onload = () => {
              this.previewUrl = previewReader.result;
            };
            previewReader.readAsDataURL(this.selectedFile);
          }
        }, 'image/webp', 0.8); //  calidad 80% backend comprime mas 50%
      };
    };
    reader.readAsDataURL(file);
  }
}

 onSubmit() {
  if (this.productForm.valid) {
    const payload = this.productForm.value;

    // Crear FormData para enviar datos + imagen
    const formData = new FormData();

    // Agregar los campos simples
    for (const key in payload) {
      if (key !== 'customFields' && payload[key] !== null && payload[key] !== undefined) {
        formData.append(key, payload[key]);
      }
    }

    // Agregar customFields como JSON
    if (payload.customFields && payload.customFields.length > 0) {
      formData.append('customFields', JSON.stringify(payload.customFields));
    }

    // Agregar imagen si existe
    if (this.selectedFile) {
      formData.append('photo', this.selectedFile, this.selectedFile.name);
    }

    this.itemsS.create(formData).subscribe({
      next: () => {
        Swal.fire({
          position: 'center',
          icon: 'success',
          title: 'Guardado correctamente',
          showConfirmButton: false,
          timer: 1500,
        }).then(() => {
          this.formSubmit.emit();
        });
      },
      error: (err) => {
        console.error(err);
        const mensaje =
          err?.error?.message ||
          (err?.error?.errors
            ? Object.values(err.error.errors).flat().join(', ')
            : 'Error desconocido');

        Swal.fire({
          position: 'center',
          icon: 'error',
          title: 'Error al guardar',
          text: mensaje,
          showConfirmButton: true,
        });
      },
    });
  }
}

}
