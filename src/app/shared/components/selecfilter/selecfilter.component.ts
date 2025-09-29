import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-selecfilter',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './selecfilter.component.html',
  styleUrl: './selecfilter.component.css'
})
export class SelecfilterComponent {
  @Input() options: any[] = [];
  @Input() selectedValue: any | null = null;   
  @Output() optionSelected = new EventEmitter<any>();

  selectedOption: any | null = null;
  filteredOptions: any[] = [];
  showDropdown = false;
  activeIndex = 0;
ngOnChanges(changes: SimpleChanges) {
  if (changes['options'] || changes['selectedValue']) {
    this.filteredOptions = [...this.options];

    if (this.selectedValue) {
      const match = this.options.find(o => o.name === this.selectedValue.name );
      if (match) {
        this.selectedOption = match;
        console.log('Matched option:', match);
      } else {
        this.selectedOption = { name: this.selectedValue.name  };
      }
    }
  }
}

  onInput(event: any) {
    const value = event.target.value.toLowerCase();
    this.filteredOptions = this.options.filter((opt: any) =>
      opt.name.toLowerCase().includes(value)
    );
    this.activeIndex = 0;
    this.showDropdown = true;
  }

  selectOption(option: any) {
  this.selectedOption = option;

  const emittedValue = option.id !== undefined ? { name: option.name } : option;
  this.optionSelected.emit(emittedValue);

  this.showDropdown = false;
}


  onKeydown(event: KeyboardEvent) {
    if (!this.showDropdown) {
      this.showDropdown = true;
    }

    if (event.key === 'ArrowDown') {
      this.activeIndex = (this.activeIndex + 1) % this.filteredOptions.length;
      event.preventDefault();
    } else if (event.key === 'ArrowUp') {
      this.activeIndex = (this.activeIndex - 1 + this.filteredOptions.length) % this.filteredOptions.length;
      event.preventDefault();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (this.filteredOptions.length > 0 && this.filteredOptions[this.activeIndex]) {
        this.selectOption(this.filteredOptions[this.activeIndex]);
      } else {
        const inputElement = event.target as HTMLInputElement;
        const customOption = { name: inputElement.value };
        this.optionSelected.emit(customOption);
        this.selectedOption = customOption;
        this.showDropdown = false;
      }
    } else if (event.key === 'Escape') {
      this.showDropdown = false;
    }
  }

onBlur(event: FocusEvent) {
  
  const inputElement = event.target as HTMLInputElement;
  const value = inputElement.value.trim();

  if (value) {
    if (this.selectedOption && this.selectedOption.name === value) {
  this.optionSelected.emit(this.selectedOption);

      this.showDropdown = false;

    } else if (this.filteredOptions.length === 0) {
      const customOption = { name: value };
      this.optionSelected.emit(customOption);
      this.selectedOption = customOption;
      this.showDropdown = false;
    }
  }

}

}
