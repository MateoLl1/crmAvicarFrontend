import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { ClasificationService } from '../../../services/clasification.service';
import { CreateclasificationComponent } from "./createclasification/createclasification.component";
import * as bootstrap from 'bootstrap';
@Component({
  selector: 'app-clasification',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent, CreateclasificationComponent],
  templateUrl: './clasification.component.html',
  styleUrl: './clasification.component.css'
})
export class ClasificationComponent  implements OnInit{

  ngOnInit(): void {
       this.clasificaS.getAll().subscribe((e)=>{
      this.data = e
    })
  }
  data : any[] = []
  selected:any = {description: "", id: "", state: "" }
  private clasificaS = inject(ClasificationService)

  rowclicked(event:any){
    this.selected = event
  }
  formsubmit(event:any){
    console.log(event)
  this.clasificaS.create(event).subscribe((e)=>{
     console.log(e)
  })}
    edit(){
if(this.selected.id){
  this.openmodal()
}
    }
  new(){
  this.selected = {description: "", id: "", state: "" }
this.openmodal()
}
    openmodal(){

const modalElement = document.getElementById('clasificationmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
    }
    
  

}
