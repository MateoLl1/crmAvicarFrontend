import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';
import { CustomersService } from '../../../../services/customers.service';
import { TemplateitemsService } from '../../../../services/templateitems.service';
import { SelecfilterComponent } from '../../../../shared/components/selecfilter/selecfilter.component';
import { EmployerService } from '../../../../services/employer.service';
import { IdTypeService } from '../../../../services/id-type.service';
import { DepartureService } from '../../../../services/departure.service';

@Component({
  selector: 'app-createemployers',
  standalone: true,
  imports: [ReactiveFormsModule,SelecfilterComponent],
  templateUrl: './createemployers.component.html',
  styleUrl: './createemployers.component.css'
})
export class CreateemployersComponent {
  @Input() itemData: any | null = null; 
  @Output() formSubmit = new EventEmitter<any>();
  private customersS = inject(CustomersService)
  private employerS = inject(EmployerService)
  private typeidS=inject(IdTypeService)
  private departureS = inject(DepartureService)
  cities : any[] = [];
  states : any[] = [];
  countries : any[] = [];
  phonecodes : any[] = []
  idtypes : any[] = []
  departaments : any[] = []
  leveleducations : any[] = []
  professions : any[] = []
  previewUrl: string | ArrayBuffer | null = null;
selectedFile: File | null = null;


  customerform: FormGroup;
  templates: any[] = []; 

  private templateS = inject(TemplateitemsService);

  constructor(private fb: FormBuilder) {
    this.customerform = this.fb.group({
      id: [null],
      name: ['', Validators.required],
      lastname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      address: ['',[Validators.required, Validators.minLength(1) , ]],
      phones: this.fb.array([]),
      idnumber: ['', [Validators.required]],
      state: [1],
      customFields: this.fb.array([]),
      country: ['', [Validators.required]],
      province: ['', [Validators.required]],
      city: ['', [Validators.required]],
      departament: [''],
      profession: ['',],
      idleveleducation: ['',],
      birthdate: ['', Validators.required],
      startdate: ['', Validators.required],
      enddate: [''],
      idtypeid: ['', Validators.required],
        photo: [null],
      salary: [0, [Validators.min(0)]],

    });
  }

  getleveleducation(){
  this.employerS.getLeveleducations().subscribe((res:any)=>{
    this.leveleducations=res;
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


getprofessions(){
  this.employerS.getProfessions().subscribe((res:any)=>{
    console.log(res);
    this.professions=res.map((p:any)=>({name:p.description}));
  });
}
getdeparture(){
  this.departureS.getAll().subscribe((res:any)=>{
    console.log(res.data);
    this.departaments=res.data;
  });
}

getidtype(){
   this.typeidS.getAll().subscribe((res:any)=>{
    this.idtypes=res.data;

  });
}

isInvalid(controlName: string): boolean {
  const control = this.customerform.get(controlName);
  return !!(control && control.invalid && (control.dirty || control.touched));
}


  ngOnInit(): void {
    this.getprofessions()
this.getleveleducation();
    this.getidtype();
    this.getdeparture();
    this.customersS.getCountries().subscribe((res: any) => {
      this.countries = res;
      console.log(this.countries);

      this.phonecodes = res.map((c: any) => (c.phone_code ? { name: c.phone_code } : null)).filter(Boolean)  .sort((a: any, b: any) => Number(a.name) - Number(b.name));;
    });

    this.templateS.getall("employers").subscribe((res: any) => {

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


onCountrySelected(e:any){
 this.customerform.patchValue({country: e.name});
  this.customersS.getStates(e.name).subscribe((states: any) => {
    this.states = states;
    console.log(this.states);
  });
}
onProfessionSelected(e:any){
  this.customerform.patchValue({profession: e.name});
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
      lastname: '',
      email: '',
      address: '',
      idcity: '',
      phone: '',
      phonecode: '+593',
      idnumber: '',
      state: 1,
      country: '',
      province: '',
      city: '',
      salary: 0,
      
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
      lastname: data.lastname || '',
      email: data.email || '',
      birthdate: data.birthdate || '',
      startdate: data.dateregister	 || '',
      enddate: data.dateexit	 || '',
      profession: data.profession?.description || '',
      idleveleducation: data.leveleducation?.id || '',
      departament: data.departament?.id || '',
      idtypeid: data.idtypeid || '',
      address: data.address || '',
      idcity: data.idcity || '',

      idnumber: data.idnumber || '',
      state: data.state || 1,
      country: data.city?.state?.country?.name || '',
      province: data.city?.state?.name || '',
      city: data.city?.name || '',
      salary: data.salary || 0,
    });
    if(!data.customfields){
      console.warn('No custom fields found');
      this.initCustomFields();
    }
    if(data.customfields){
  const itemFields = JSON.parse(data?.customfields) || []; 

 console.warn(itemFields);
    this.templates.forEach(template => {
      const match = itemFields.find((cf: any) => cf.label === template.label);
      this.addCustomField({
        ...template,
        value: match ? match.value : '' 
      });
    });
}
   
  }

onSubmit() {
  console.log(this.customerform.value);
  if (this.customerform.valid) {
    const formData = new FormData();

    Object.keys(this.customerform.value).forEach(key => {
      const value = this.customerform.value[key];

      if (key !== 'photo' && key !== 'phones') { 
        formData.append(key, value ?? '');
      }
    });

    formData.append('phones', JSON.stringify(this.customerform.value.phones ?? []));
    formData.append('customFields', JSON.stringify(this.customerform.value.customFields ?? []));

    if (this.selectedFile) {
      formData.append('photo', this.selectedFile);
    }

    this.employerS.createemployer(formData).subscribe({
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
      error: (err: any) => {
        let errorMsg = '';
        if (err.error && err.error.errors) {
          errorMsg = Object.values(err.error.errors)
            .flat()
            .join('<br>'); 
        } else if (err.error && err.error.message) {
          errorMsg = err.error.message;
        } else {
          errorMsg = 'Error al guardar';
        }

        Swal.fire({
          position: 'center',
          icon: 'error',
          title: 'Error al guardar',
          html: errorMsg, 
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
    phone: [phoneData?.phone || '', [Validators.required, Validators.minLength(1), Validators.pattern(/^\d+$/) ]],
  });
  this.phones.push(phoneGroup);
}

removePhone(index: number) {
  this.phones.removeAt(index);
}

}
