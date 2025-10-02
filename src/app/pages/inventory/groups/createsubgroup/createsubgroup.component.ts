import { Component, ElementRef, EventEmitter, inject, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { GroupService } from '../../../../services/group.service';
import { SubGroupService } from '../../../../services/sub-group.service';
import { GroupModel } from '../../../../models/group.model';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-createsubgroup',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './createsubgroup.component.html',
  styleUrl: './createsubgroup.component.css'
})
export class CreatesubgroupComponent  implements OnInit , OnChanges{

  private gruposS = inject(GroupService)
  private subgruposS = inject(SubGroupService)
  grupos:GroupModel[] = []
  @Input() subgroup: any = null;     
  @Output() formSubmit = new EventEmitter<any>();
 subgroupForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.subgroupForm = this.fb.group({
      id:[""],
      description: ['', Validators.required],
      state: ['1', Validators.required],
      group: ["", Validators.required]
    });
  }
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['subgroup'] && this.subgroup) {
      this.subgroupForm.patchValue({
        id: this.subgroup.id,
        description: this.subgroup.description,
        state: this.subgroup.state?.toString(),
        
        group: Number(this.subgroup.group)
      });
    }
  }

    onSubmit() {
    if (this.subgroupForm.valid) {
      const payload = {
        ...this.subgroup,
        ...this.subgroupForm.value
      };
      this.formSubmit.emit(payload);
    }
  }


  ngOnInit(): void {
this.gruposS.getAll({all:true}).subscribe((e)=>{

  this.grupos = e
})
  }


 
  
}
