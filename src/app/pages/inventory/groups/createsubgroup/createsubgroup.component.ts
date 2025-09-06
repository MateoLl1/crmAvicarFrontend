import { Component, EventEmitter, inject, Input, OnInit, Output, SimpleChanges } from '@angular/core';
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
export class CreatesubgroupComponent  implements OnInit{

  private gruposS = inject(GroupService)
  private subgruposS = inject(SubGroupService)
  grupos:GroupModel[] = []
  @Input() subgroup: any = null;     // 👈 recibe el subgrupo a editar (si hay)
  @Output() formSubmit = new EventEmitter<any>();

 subgroupForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.subgroupForm = this.fb.group({
      descripcion: ['', Validators.required],
      estado: ['1', Validators.required],
      grupo: [null, Validators.required]
    });
  }
   ngOnChanges(changes: SimpleChanges): void {
    if (changes['subgroup'] && this.subgroup) {
      // Pre-cargar valores cuando se edita
      this.subgroupForm.patchValue({
        descripcion: this.subgroup.description,
        estado: this.subgroup.state?.toString(),
        grupo: this.subgroup.idgroup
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
      console.log('Formulario enviado:', payload);
    }
  }


  ngOnInit(): void {
this.gruposS.getAll().subscribe((e)=>{

  this.grupos = e
})
  }

  
}
