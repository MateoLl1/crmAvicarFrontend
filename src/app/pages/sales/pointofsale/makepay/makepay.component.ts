import { Component, EventEmitter, inject, Input, OnChanges, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { PointofsaleService } from '../../../../services/pointofsale.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-makepay',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './makepay.component.html',
  styleUrls: ['./makepay.component.css'],
})
export class MakepayComponent implements OnInit, OnChanges {
  private salesS = inject(PointofsaleService);

  @Input() itemData: any | null = null;
  @Input() total: number = 0;
  @Output() formSubmit = new EventEmitter<any>();

  customerform: FormGroup;
  typepayments: any[] = [];
  financialplatforms: any[] = [];

  constructor(private fb: FormBuilder) {
    this.customerform = this.fb.group({
      idsale: [null, Validators.required],
      number: [null],
      payments: this.fb.array([]), // <-- FormArray para varios pagos
    });
  }

  ngOnInit(): void {
    this.salesS.getTypePayments().subscribe((data: any) => {
      this.typepayments = data;
    });

    this.salesS.getFinancialPlatforms().subscribe((data: any) => {
      this.financialplatforms = data;
    });
  }

  ngOnChanges(): void {
    if (this.itemData.id) {
      this.customerform.patchValue({
        idsale: this.itemData.id,
        number: this.itemData.number,
      });
      if (this.total>0) {
        this.addPayment(); // agrega al menos un pago por defecto
      }
    }
  }

  get payments(): FormArray {
    return this.customerform.get('payments') as FormArray;
  }

  addPayment() {
    const paymentGroup = this.fb.group({
      money: [0, [Validators.required,  Validators.max(this.total)]],
      idtypepay: [1, Validators.required],
      idfinancialplatform: [null, Validators.required],
      time: [new Date(), Validators.required],
      date: [new Date(), Validators.required],
    });
    this.payments.push(paymentGroup);
  }

  removePayment(index: number) {
    this.payments.removeAt(index);
  }

  onSubmit() {
    if (this.customerform.valid) {
      const pagos = this.customerform.value.payments
      console.log(pagos)
     let cantidad = 0
     pagos.map((e:{money:number})=>{
       cantidad += e.money
     })
     if(cantidad > this.total){
      Swal.fire( 'La suma de los pagos no puede ser mayor al total' )
     }else{

      this.formSubmit.emit(this.customerform.value)
      // limpair 
      this.customerform.reset();
      this.payments.clear();
     }
    } 
  }

  isInvalid(control: any): boolean {
    return !!(control && control.invalid && (control.dirty || control.touched));
  }
}
