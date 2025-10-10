import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { ClasificationService } from '../../../services/clasification.service';
import { CreateclasificationComponent } from "./createclasification/createclasification.component";
import * as bootstrap from 'bootstrap';
import Swal from 'sweetalert2';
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
  selectedtable:any
  selected:any = {description: "", id: "", state: "" }
  private clasificaS = inject(ClasificationService)

  rowclicked(event:any){
    this.selectedtable = event
  }
  formsubmit(event:any){



  this.clasificaS.create(event).subscribe((e)=>{
    Swal.fire({
      icon: 'success',
      title: 'Clasificación guardado exitosamente',
      showConfirmButton: false,
      timer: 2000
    })
    this.ngOnInit()
     this.closemodal()
  })}
    edit(){
      this.selected = this.selectedtable
if(this.selected.id){
  this.openmodal()
}
    }
    delete(){
      this.selected = this.selectedtable
      if(this.selected.id){
      this.clasificaS.delete(this.selected.id).subscribe((e)=>{
        Swal.fire({
           icon: 'success',
              title: 'Clasificación eliminado exitosamente',
              showConfirmButton: false,
              timer: 2000
        })
      })}else{
        console.log('select a clasification');
      }
    }
  new(){
  this.selected = {description: "", id: "", state: "1" }
this.openmodal()
}
    openmodal(){

const modalElement = document.getElementById('clasificationmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
    }

      closemodal() {
      const modalElement = document.getElementById('clasificationmodal');
      if (modalElement) {
        const modal = bootstrap.Modal.getInstance(modalElement);
        if (modal) {
          modal.hide();
        }
      }
    }
    
  

}
