import { Component, Input, inject, OnChanges, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIcon } from "@angular/material/icon";
import { SubGroupService } from '../../../../services/sub-group.service';
import { ItemsService } from '../../../../services/items.service';
import { TaxService } from '../../../../services/tax.service';

@Component({
  selector: 'app-createitem',
  standalone: true,
  imports: [ReactiveFormsModule, MatIcon],
  templateUrl: './createitem.component.html',
  styleUrl: './createitem.component.css'
})
export class CreateitemComponent implements OnChanges {
  
  @Input() itemData: any | null = null; 

  productForm: FormGroup;
  subGroups: any[] = [];
taxes:any[]=[]
  private subGS = inject(SubGroupService);
  private itemsS = inject(ItemsService);
  private taxesS = inject(TaxService)

  constructor(private fb: FormBuilder) {
    this.productForm = this.fb.group({
      id: [null], 
      name: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0)]],
      amount: [1, [Validators.required, Validators.min(1)]],
      description: [''],
      state: [1],
      idsubgroup: ['', Validators.required],
      customFields: this.fb.array([])  ,
      idtaxes:['' ,Validators.required]
    });
  }

  ngOnInit(): void {
    this.subGS.getAll({ all: true }).subscribe({
      next: (res: any) => {
        this.subGroups = res;
      }
    });
    this.taxesS.getAll({ all: true }).subscribe({
      next: (res: any) => {
        console.log("taxes"+res);
        this.taxes = res;
      },
    });

  }

  ngOnChanges(changes: SimpleChanges): void {
    this.productForm.reset()
    const data = this.itemData;
  if (changes['itemData'] && data && Object.keys(data).length > 0) {
    this.setFormData(data);
  }
  }

  get customFields() {
    return this.productForm.get('customFields') as FormArray;
  }

  addCustomField(fieldData: any = null) {
    const field = this.fb.group({
      label: [fieldData?.label || '', Validators.required],
      type: [fieldData?.type || 'text', Validators.required],
      required: [fieldData?.required || false],
      value: [fieldData?.value || '']
    });
    this.customFields.push(field);
  }

  removeCustomField(index: number) {
    this.customFields.removeAt(index);
  }

  setFormData(data: any) {
    this.productForm.patchValue({
      id: data.id || null,
      name: data.name,
      price: data.price,
      amount: data.amount,
      description: data.description,
      state: data.state,
      idsubgroup: data.subgroup.id || '',
      idtaxes:data.taxes.id || '',

    });

    this.customFields.clear();
    if (data.customfields && Array.isArray(data.customfields)) {
      data.customfields.forEach((cf: any) => this.addCustomField(cf));
    }
  }

  onSubmit() {
    if (this.productForm.valid) {
      const payload = this.productForm.value;
  this.itemsS.create(payload).subscribe({
        next: (res: any) => {
          alert("Item guardado correctamente")
         
        },
        error: (err: any) => {
          alert("Error al guardar el item")
        }
      });

    }
  }
}
