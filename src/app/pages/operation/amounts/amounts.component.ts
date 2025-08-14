import {Component, OnInit, signal} from '@angular/core';
import {AmountModel} from '../../../models/model.index';
import {AmountService} from '../../../services/amount.service';
import {ModalComponent} from '../../../components/modal/modal.component';
import { CommonModule } from '@angular/common';
import {FormControl, ReactiveFormsModule, FormGroup, Validators} from '@angular/forms';

@Component({
  selector: 'app-amounts',
  standalone: true,
  imports: [
    ModalComponent,
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './amounts.component.html',
  styleUrl: './amounts.component.css'
})
export class AmountsComponent implements OnInit{
  amounts: AmountModel[] = []
  selectedAmount: AmountModel | null = null;
  showForm: boolean = false;

  formAmount = signal<FormGroup>(
    new FormGroup({
      value: new FormControl('', [Validators.minLength(2), Validators.required])
    })
  )

  constructor(private amountService: AmountService) {
  }
  ngOnInit() {
    this.getAmounts()
    console.log('ttt')
  }

  onSubmit(amount: AmountModel){
    if (this.selectedAmount?.id) {
      this.updateAmount(this.selectedAmount.id, amount);
    } else {
      this.createAmount(amount);
    }
  }

  getAmounts(): void {
    this.amountService.getAll().subscribe({
      next: data => {
        this.amounts = data;
        console.log('All amounts:', this.amounts);
      },
      error: err => console.log(err)
    });
  }

  createAmount(amount: AmountModel): void {
    this.amountService.store(amount).subscribe(
      response =>{
        this.saveAmount(amount)
        this.formAmount().reset();
        // this.getAmounts()
      },
      err => console.log(err)
    );
  }


  updateAmount(id: number, amount: AmountModel): void {
    this.amountService.update(id, amount).subscribe({
      next: data => {
        console.log('Updated:', data);
        this.getAmounts(); // refrescar lista
      },
      error: err => console.log(err)
    });
  }

  deleteAmount(id: number): void {
    this.amountService.delete(id).subscribe({
      next: () => {
        this.showForm = false; // mostrar el formulario
        this.formAmount().reset();
        this.getAmounts();
      },
      error: err => console.log(err)
    });
  }

  saveAmount(amount: AmountModel){
    const index = this.amounts.findIndex(element => element.id === amount.id)
    if (index === -1){
      this.amounts.push()
    }else {
      this.amounts[index] = amount
    }
  }

  selectOnly(amount: AmountModel) {
    if (this.selectedAmount?.id === amount.id) {
      this.selectedAmount = null;
      this.showForm = false;
      this.formAmount().reset();
    } else {
      this.selectedAmount = amount;
      this.showForm = true;
      this.formAmount().patchValue({
        value: amount.value
      });
    }
  }

  selectAmount(amount: AmountModel): void {
    this.formAmount().patchValue({
      value: amount.value
    });
  }

  newAmount() {
    this.selectedAmount = null;
    this.showForm = true; // mostrar el formulario
    this.formAmount().reset(); // limpiar campos
  }
}
