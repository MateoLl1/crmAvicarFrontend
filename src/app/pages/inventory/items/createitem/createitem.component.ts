import { Component, Input, inject, OnChanges, OnInit, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatIcon } from "@angular/material/icon";
import { SubGroupService } from '../../../../services/sub-group.service';
import { ItemsService } from '../../../../services/items.service';
import { TaxService } from '../../../../services/tax.service';
import { ItemcategoryService } from '../../../../services/itemcategory.service';
import { TemplateitemsService } from '../../../../services/templateitems.service';

@Component({
  selector: 'app-createitem',
  standalone: true,
  imports: [ReactiveFormsModule, ],
  templateUrl: './createitem.component.html',
  styleUrls: ['./createitem.component.css']
})
export class CreateitemComponent implements OnInit, OnChanges {

  @Input() itemData: any | null = null; 

  productForm: FormGroup;
  subGroups: any[] = [];
  taxes: any[] = [];
  itemCategory: any;
  templates: any[] = []; // Guardamos templates parseados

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
      costo: [0, [Validators.min(0)]],
      idsubgroup: ['', Validators.required],
      customFields: this.fb.array([]),
      idtaxes: ['', Validators.required],
      idcategory: ['']
    });
  }

  ngOnInit(): void {
    // Cargar subgrupos
    this.subGS.getAll({ all: true }).subscribe(res => this.subGroups = res);

    // Cargar impuestos
    this.taxesS.getAll({ all: true }).subscribe((res:any) => this.taxes = res);

    // Cargar categorías
    this.categoryS.getall().subscribe(res => this.itemCategory = res);

    // Cargar templates solo una vez
    this.templateS.getall().subscribe((res: any) => {
      this.templates = [];

      res.forEach((t: { customfields: string; }) => {
        if (t.customfields) {
          // Parsear el string JSON
          const fields = JSON.parse(t.customfields);
          fields.forEach((f: any) => {
            // Solo tomamos label, type y required
            this.templates.push({
              label: f.label,
              type: f.type,
              required: f.required
            });
          });
        }
      });

      // Si estamos creando (no hay itemData o no tiene id), inicializamos customFields
      if (!this.itemData || !this.itemData.id) {
        this.initCustomFields();
      }
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['itemData'] && this.itemData) {
      this.setFormData(this.itemData);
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

  removeCustomField(index: number) {
    this.customFields.removeAt(index);
  }

  // Inicializa customFields desde templates (para creación)
  initCustomFields() {
    this.customFields.clear();
    this.templates.forEach(template => {
      this.addCustomField({ ...template, value: '' }); // value vacío en creación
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

    if (!this.templates || this.templates.length === 0) return;

    // Patch de los datos básicos del item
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
      idcategory: data.category?.id || ''
    });

    const itemFields = data.customfields || []; // aquí viene con value

    // Mapear templates y agregar value solo si existe en el item
    this.templates.forEach(template => {
      const match = itemFields.find((cf: any) => cf.label === template.label);
      this.addCustomField({
        ...template,
        value: match ? match.value : '' // si no existe, vacío
      });
    });
  }

  onSubmit() {
    if (this.productForm.valid) {
      const payload = this.productForm.value;

      this.itemsS.create(payload).subscribe({
        next: () => alert("Item guardado correctamente"),
        error: () => alert("Error al guardar el item")
      });
    }
  }
}
