import { Component, EventEmitter, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-createtypetaxes',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './createtypetaxes.component.html',
  styleUrl: './createtypetaxes.component.css'
})
export class CreatetypetaxesComponent {
  @Input() group: any = null;     
  @Output() formSubmit = new EventEmitter<any>();
 groupForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.groupForm = this.fb.group({
      id:[""],
      description: ['', Validators.required],
      state: ['1', Validators.required],
    });
  }
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['group'] && this.group) {
      this.groupForm.patchValue({
        id: this.group.id,
        description: this.group.description,
        state: this.group.state?.toString(),
        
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


  ngOnInit(): void {

  }


}
