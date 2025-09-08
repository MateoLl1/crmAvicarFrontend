import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { GroupModel } from '../../../../models/group.model';
import { GroupService } from '../../../../services/group.service';
import { ClasificationService } from '../../../../services/clasification.service';

@Component({
  selector: 'app-creategroup',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './creategroup.component.html',
  styleUrl: './creategroup.component.css'
})
export class CreategroupComponent {

  private clasificaS = inject(ClasificationService)
  private gruposS = inject(GroupService)
  grupos:GroupModel[] = []
  @Input() group: any = null;     
  @Output() formSubmit = new EventEmitter<any>();
 groupForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.groupForm = this.fb.group({
      id:[""],
      description: ['', Validators.required],
      state: ['1', Validators.required],
      clasification: ["", Validators.required]
    });
  }
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['group'] && this.group) {
      this.groupForm.patchValue({
        id: this.group.id,
        description: this.group.description,
        state: this.group.state?.toString(),
        
        clasification: Number(this.group.clasification)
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
this.clasificaS.getAll().subscribe((e)=>{

  this.grupos = e
})
  }


 
  
}
