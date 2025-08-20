import {Component, OnInit, signal} from '@angular/core';
import {AmountModel} from '../../../models/model.index';
import {AmountService} from '../../../services/amount.service';
import { CommonModule } from '@angular/common';
import {FormControl, ReactiveFormsModule, FormGroup, Validators, FormsModule} from '@angular/forms';
import {MatIcon} from '@angular/material/icon';
import {saveAs} from 'file-saver';

@Component({
  selector: 'app-amounts',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    MatIcon
  ],
  templateUrl: './amounts.component.html',
  styleUrl: './amounts.component.css'
})
export class AmountsComponent implements OnInit{
  amounts: AmountModel[] = []
  selectedAmount: AmountModel | null = null;
  showForm: boolean = false;
  currentPage = 1;
  lastPage = 1;
  perPage = 10;
  total = 0;
  totalAll = 0;

  sortBy: string = 'id';
  sortOrder: string = 'desc';
  searchTerm: string = '';
  state: string = '1';
  alertMessage: string = '';

  formAmount = signal<FormGroup>(
    new FormGroup({
      value: new FormControl('', [Validators.minLength(2), Validators.required])
    })
  )

  constructor(private amountService: AmountService) {
  }
  ngOnInit() {
    this.getAmounts()
  }

  onSubmit(amount: AmountModel){
    if (this.selectedAmount?.id) {
      this.updateAmount(this.selectedAmount.id, amount);
    } else {
      this.createAmount(amount);
    }
  }

  getAmounts(page: number = 1): void {
    this.amountService.getAll(page, this.perPage, this.sortBy, this.sortOrder, this.searchTerm, this.state).subscribe({
      next: response => {
        this.amounts = response.data || [];
        this.currentPage = response.meta?.current_page || 1;
        this.lastPage = response.meta?.last_page || 1;
        this.total = response.meta?.total || 0;
        this.totalAll = response.meta?.total_all || 0;
      },
      error: err => console.log(err)
    });
  }

  createAmount(amount: AmountModel): void {
    this.amountService.store(amount).subscribe({
      next: (response) => {
        this.amounts.unshift(response);
        this.getAmounts();
        this.formAmount().reset();
      },
      error: err => this.alertMessage = 'Error al crear el registro'
    });
  }


  updateAmount(id: number, amount: AmountModel): void {
    this.amountService.update(id, amount).subscribe({
      next: data => {
        this.getAmounts();
      },
      error: err => console.log(err)
    });
  }

  deleteAmount(id: number): void {
    this.amountService.delete(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formAmount().reset();
        this.getAmounts();
      },
      error: err => console.log(err)
    });
  }

  downloadExcel() {
    this.amountService.exportExcel().subscribe({
      next: (blob: Blob) => {
        saveAs(blob, 'Amount.xlsx');
      },
      error: (err) => console.log(err)
    });
  }

  downloadPdf() {
    this.amountService.exportPdf().subscribe(blob => {
      saveAs(blob, 'Amount.pdf'); // igual para PDF
    });
  }

  toggleState(id: number):void{
    this.amountService.changeState(id).subscribe({
      next: () => {
        this.showForm = false;
        this.formAmount().reset();
        this.getAmounts();
      },
      error: err => console.log(err)
    });
  }

  selectOnly(amount: AmountModel) {
    if (this.selectedAmount?.id === amount.id) {
      this.selectedAmount = null;
    } else {
      this.selectedAmount = amount;
    }
    this.showForm = false;
    this.formAmount().reset();
  }

  selectAmount(amount: AmountModel): void {
    if (!amount) return;
    this.showForm = true;
    this.formAmount().patchValue({
      value: amount.value
    });
  }

  newAmount() {
    this.selectedAmount = null;
    this.showForm = true;
    this.formAmount().reset();
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.getAmounts(this.currentPage - 1);
    }
  }

  nextPage() {
    if (this.currentPage < this.lastPage) {
      this.getAmounts(this.currentPage + 1);
    }
  }
  changeSort(column: string) {
    if (this.sortBy === column) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = column;
      this.sortOrder = 'asc';
    }
    this.getAmounts(1);
  }

  cancelForm(): void {
    this.formAmount().reset();
    this.showForm = false;
  }
  onSearch(): void {
    this.getAmounts(1);
  }
}
