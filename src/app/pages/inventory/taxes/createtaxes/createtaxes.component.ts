import { Component, EventEmitter, inject, Input, Output, SimpleChanges } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { GroupModel } from '../../../../models/group.model';
import { ClasificationService } from '../../../../services/clasification.service';
import { GroupService } from '../../../../services/group.service';
import { TypetaxService } from '../../../../services/typetax.service';

@Component({
  selector: 'app-createtaxes',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './createtaxes.component.html',
  styleUrl: './createtaxes.component.css'
})
export class CreatetaxesComponent {

  private clasificaS = inject(TypetaxService)
  grupos:GroupModel[] = []
  @Input() group: any = null;     
  @Output() formSubmit = new EventEmitter<any>();
 groupForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.groupForm = this.fb.group({
      id:[""],
      description: ['', Validators.required],
      default:[],
      percent:[],
      value:[],
      codigoelectronico:[],
      date:[],
      state: ['1', Validators.required],
      idtypetaxes	: ["", Validators.required]
    });
  }
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['group'] && this.group) {
      this.groupForm.patchValue({
        id: this.group.id,
        description: this.group.description,
        default: this.group.default,
        percent: this.group.percent,
        value: this.group.value,
        codigoelectronico: this.group.codigoelectronico,
        date: this.group.date,
        state: this.group.state?.toString(),
        
        idtypetaxes: Number(this.group.typetaxes.id)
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
this.clasificaS.getall().subscribe((e:any)=>{

  this.grupos = e
})
  }


 
}
