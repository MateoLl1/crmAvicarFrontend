import { Component, inject } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { TypetaxService } from '../../../services/typetax.service';
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import * as bootstrap from 'bootstrap';
import { CreatetypetaxesComponent } from "./createtypetaxes/createtypetaxes.component";
@Component({
  selector: 'app-typetaxes',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent, CreatetypetaxesComponent],
  templateUrl: './typetaxes.component.html',
  styleUrl: './typetaxes.component.css'
})
export class TypetaxesComponent {
  private typetS= inject(TypetaxService)
   data: any[] = []
   selected :any
  ngOnInit(): void {

    this.typetS.getall().subscribe((data: any) => {
      this.data = data;
    })
  

  }
  rowselect(e:any){
    this.selected = e
  }
  new(){
 this.selected = null
    this.openmodal()
  }
  edit(){
    if(this.selected){

      this.openmodal();
    }else{
      alert('select row first');
    }
  }
  submitform(event:any){
    this.typetS.create(event).subscribe((data:any)=>{
      console.log(data);
    })
  }
  delete(id:any){
  }
   openmodal(){
  
  const modalElement = document.getElementById('typetaxesmodal');
      if (modalElement) {
        const modal = new bootstrap.Modal(modalElement);
        modal.show();
      }
      }

}
