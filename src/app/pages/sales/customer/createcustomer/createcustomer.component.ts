import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormArray, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { TemplateitemsService } from '../../../../services/templateitems.service';
import { SelecfilterComponent } from "../../../../shared/components/selecfilter/selecfilter.component";
import { CustomersService } from '../../../../services/customers.service';
import { IdTypeService } from '../../../../services/id-type.service';

@Component({
  selector: 'app-createcustomer',
  standalone: true,
  imports: [ReactiveFormsModule, SelecfilterComponent],
  templateUrl: './createcustomer.component.html',
  styleUrl: './createcustomer.component.css'
})
export class CreatecustomerComponent {

  @Input() itemData: any | null = null; 
  @Output() formSubmit = new EventEmitter<any>();
  private customersS = inject(CustomersService)
  private typeidS=inject(IdTypeService)
  cities : any[] = [];
  states : any[] = [];
  countries : any[] = [];
  phonecodes : any[] = []
  idtypes : any[] = []
  showExtra = false;


  customerform: FormGroup;
  templates: any[] = []; 

  private templateS = inject(TemplateitemsService);

  constructor(private fb: FormBuilder) {
    this.customerform = this.fb.group({
      id: [null],
      name: ['', Validators.required],
      idtype:[1, Validators.required],
      lastname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      address: ['',[, Validators.minLength(1) , ]],
      phones: this.fb.array([]),
      zipcode: ['', []],
      idnumber: ['', [Validators.required]],
      state: [1],
      customFields: this.fb.array([]),
      country: ['', []],
      province: ['', []],
      city: ['', []],
      description: ['', [Validators.maxLength(500)]],

    });
  }
isInvalid(controlName: string): boolean {
  const control = this.customerform.get(controlName);
  return !!(control && control.invalid && (control.dirty || control.touched));
}


  ngOnInit(): void {
this.getidtype()
    this.customersS.getCountries().subscribe((res: any) => {
      this.countries = res;
      console.log(this.countries);

      this.phonecodes = res.map((c: any) => (c.phone_code ? { name: c.phone_code } : null)).filter(Boolean)  .sort((a: any, b: any) => Number(a.name) - Number(b.name));;
    });

    this.templateS.getall("customers").subscribe((res: any) => {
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

  getidtype(){
   this.typeidS.getAll().subscribe((res:any)=>{
    this.idtypes=res.data;

  });
}

onCountrySelected(e:any){
 this.customerform.patchValue({country: e.name});
  this.customersS.getStates(e.name).subscribe((states: any) => {
    this.states = states;
    console.log(this.states);
  });
}
onStateSelected(e:any){
 
  this.customerform.patchValue({province: e.name});
  this.customersS.getCities(e.name).subscribe((cities: any) => {
    this.cities = cities;
  });
}
onCitySelected(e:any){
  this.customerform.patchValue({city: e.name});
}


  ngOnChanges(changes: SimpleChanges): void {
    if (changes['itemData'] && this.itemData) {
      this.setFormData(this.itemData);
      console.log(this.itemData);
    }
  }

  get customFields() {
    return this.customerform.get('customFields') as FormArray;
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

  setFormData(data: any) {
    this.customerform.reset({
      id: null,
      name: '',
      idtype: 4,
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
    });

    this.customFields.clear();

   this.phones.clear();

if (data.phones && Array.isArray(data.phones)) {
  data.phones.forEach((p: any) => this.addPhone({phone: p.number, phonecode: p.code, name: p.name, email: p.email}));
} else {
  this.addPhone(); 
}
if(data.city){

  this.customersS.getStates(data.city.state.country.name).subscribe((states: any) => {
   this.states = states;
 });
 this.customersS.getCities(data.city.state.name).subscribe((cities: any) => {
   this.cities = cities;
 });
}

    this.customerform.patchValue({
      id: data.id || null,
      name: data.name || '',
      idtype: data.idtype	 || 4,
      lastname: data.lastname || '',
      email: data.email || '',
      address: data.address || '',
      idcity: data.idcity || '',
      phone: data.phone || '',
      phonecode: data.phonecode || '+593',
      zipcode: data.zipcode || '',
      idnumber: data.idnumber || '',
      state: data.state || 1,
      country: data.city?.state?.country?.name || '',
      province: data.city?.state?.name || '',
      city: data.city?.name || '',
      description: data.description || '',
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

  onSubmit() {
    console.log(this.customerform.value);
    if (this.customerform.valid) {
      const payload = this.customerform.value;

      this.customersS.createcustomer(payload).subscribe({
        
        next: () => {
          console.log(payload)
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
  console.error(err); // para depurar en consola

  // extraer mensaje del backend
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
}

      });
    }
  }


  get phones(): FormArray {
  return this.customerform.get('phones') as FormArray;
}

addPhone(phoneData: any = null) {
  const phoneGroup = this.fb.group({
    phonecode: [phoneData?.phonecode || '+593', Validators.required],
    name: [phoneData?.name || '', ],
    email: [phoneData?.email || '', [ Validators.email]],
    phone: [phoneData?.phone || '', [ Validators.required, Validators.minLength(1), Validators.pattern(/^\d+$/) ]],
  });
  this.phones.push(phoneGroup);
}

removePhone(index: number) {
  this.phones.removeAt(index);
}

}
