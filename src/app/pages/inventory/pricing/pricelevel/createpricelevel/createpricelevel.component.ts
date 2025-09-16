import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { GroupModel } from '../../../../../models/group.model';
import { TypetaxService } from '../../../../../services/typetax.service';

@Component({
  selector: 'app-createpricelevel',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './createpricelevel.component.html',
  styleUrl: './createpricelevel.component.css'
})
export class CreatepricelevelComponent {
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
      asc_desc: ['', Validators.required],
      cuantity: ['', Validators.required  ],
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
