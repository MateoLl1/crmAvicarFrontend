import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { GroupModel } from '../../../../../models/group.model';

@Component({
  selector: 'app-creatediscount',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './creatediscount.component.html',
  styleUrl: './creatediscount.component.css'
})
export class CreatediscountComponent {

grupos:GroupModel[] = []
  @Input() group: any = null;     
  @Output() formSubmit = new EventEmitter<any>();
 groupForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.groupForm = this.fb.group({
      id:[""],
      description: ['', Validators.required],
      state: ['', Validators.required],
      type: ['', Validators.required],
      code: ['', Validators.required],
      percent: ['', Validators.required],
      dateinit: ['', Validators.required],
      dateend: ['', Validators.required], 
    });
  }
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['group'] && this.group) {
      this.groupForm.patchValue({
        id: this.group.id,
        description: this.group.description,
        state: this.group.state,
        type: this.group.type,
        asc_desc: this.group.asc_desc,
        cuantity: this.group.cuantity,
        dateinit: this.group.dateinit,
        dateend: this.group.dateend,
      });
    }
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

