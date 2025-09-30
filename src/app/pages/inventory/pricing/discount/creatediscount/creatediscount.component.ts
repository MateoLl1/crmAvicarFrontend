import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { GroupModel } from '../../../../../models/group.model';
import { PricingService } from '../../../../../services/pricing.service';

@Component({
  selector: 'app-creatediscount',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './creatediscount.component.html',
  styleUrls: ['./creatediscount.component.css']
})
export class CreatediscountComponent {

  grupos: GroupModel[] = [];
  @Input() group: any = null;     
  @Output() formSubmit = new EventEmitter<any>();
  private priceS = inject(PricingService)
  groupForm: FormGroup;
tiposdeDescuento:any[] = [];

ngOnInit(): void {
  this.priceS.getTiposDeDescuento().forEach((element:any) => {
    this.tiposdeDescuento.push(element);
  });

}
  constructor(private fb: FormBuilder) {
    this.groupForm = this.fb.group({
      id: [''],
      description: ['', Validators.required],
      state: ['', Validators.required],
      type: ['', Validators.required],
      code: ['', Validators.required],
      percent: ['', Validators.required],
      dateinit: [''],
      dateend: [''], 
    });

    // Detectamos cambios en el type
    this.groupForm.get('type')?.valueChanges.subscribe(type => {
      this.updateDateValidators(type);
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['group'] && this.group) {
      this.groupForm.patchValue({
        id: this.group.id,
        description: this.group.description,
        state: this.group.state,
        type: this.group.type,
        code: this.group.code,
        percent: this.group.percent,
        dateinit: this.group.dateinit,
        dateend: this.group.dateend,
      });
      // Actualizamos validadores según el type del grupo existente
      this.updateDateValidators(this.group.type);
    }
  }

  private updateDateValidators(type: any) {
    const dateInitControl = this.groupForm.get('dateinit');
    const dateEndControl = this.groupForm.get('dateend');

    if (type == 2) {
      dateInitControl?.setValidators([Validators.required]);
      dateEndControl?.setValidators([Validators.required]);
    } else {
      dateInitControl?.clearValidators();
      dateEndControl?.clearValidators();
      dateInitControl?.setValue('');
      dateEndControl?.setValue('');
    }

    dateInitControl?.updateValueAndValidity();
    dateEndControl?.updateValueAndValidity();
  }

  onSubmit() {
    if (this.groupForm.valid) {
      const payload = {
        ...this.group,
        ...this.groupForm.value
      };
      this.formSubmit.emit(payload);
    }
  }
}
