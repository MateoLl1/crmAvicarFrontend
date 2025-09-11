import { Component, inject } from '@angular/core';

import { TableComponent } from '../../../shared/components/table/table.component';

import { ActionToolBarComponent } from '../../../shared/components/action-tool-bar/action-tool-bar.component';
import { GroupService } from '../../../services/group.service';

import * as bootstrap from 'bootstrap';
import { CreategroupComponent } from './creategroup/creategroup.component';
import { GroupModel } from '../../../models/group.model';
import { FormsModule } from "@angular/forms";
import Swal from 'sweetalert2';
@Component({
  selector: 'app-groups',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent, CreategroupComponent, FormsModule],
  templateUrl: './groups.component.html',
  styleUrl: './groups.component.css',
})
export class GroupsComponent {



  selectedGroup:any = {description: "", id: "", state: "" , clasificacion: ""}
  private GruposS = inject(GroupService);
  
 
  groupdata: {
    id: string;
    descripcion: string;

    estado: string;
    clasificacion: string;
  }[] = [];
  data:GroupModel[] = []
  ngOnInit(): void {
this.Getgroups()

   
  }
 lastpage:number = 1;
Getgroups(search?:string,all?:boolean,page?:number) {
  this.groupdata = []
  this.GruposS.getAll({search,all,page}).subscribe((e:any)=>{
    if(all == true){
      
      this.data = e
    }else{
      this.data = e.data
    }
 this.lastpage = e.last_page
 this.data.map((d:any)=>{
  this.groupdata.push({descripcion: d.description ?? '', id: String(d.id ?? 0), estado: String(d.state ?? 0), clasificacion: d.clasification?.description ?? ''})
 })

})
}
  // buscador 
  searchTerm: string = '';
  all: boolean = false;
  page: number = 1;
  buscar($event:any){
console.log()
    this.Getgroups($event)
  }
  siguente(event:number){
    this.Getgroups(this.searchTerm,this.all,event)
  }
  anterior(event:number){
      this.Getgroups(this.searchTerm,this.all,event)

   
  }
  toggleAll() {
    this.page = 1

    this.all = !this.all;
    this.Getgroups(this.searchTerm,this.all,this.page)

  }
 



  submitformgroup(event:any){

    
    this.GruposS.create(event).subscribe((e)=>{
       Swal.fire({
            icon: 'success',
            title: 'grupo guardado exitosamente',
            showConfirmButton: false,
            timer: 2000
          })
          this.ngOnInit()
           this.closemodal()
    })}



  newgroup(){
    this.selectedGroup = {description: "", id: "", state: "" , clasificacion: ""}
    this.opengroupModal()
  }
  delete(){
    if(!this.selectedGroup.id){
      alert('Seleccione un grupo');
      
    }else{
this.GruposS.delete(this.selectedGroup.id).subscribe((e)=>{
      Swal.fire({
            icon: 'success',
            title: 'grupo eliminado exitosamente',
            showConfirmButton: false,
            timer: 2000 
    })})
    }
    
  }
  editgroup(){
    if(this.selectedGroup.id != "" && this.selectedGroup != null){
      this.opengroupModal()
    }else{
       window.alert("Seleccione un grupo");
    }

  }
  

  rowclickedgroup(event: any) {
    if(event == null){ 

      this.selectedGroup = {description: "", id: "", state: "" , clasificacion: ""}
      } else{
        
         this.data.map((e:any)=>{

         if(e.id == event.id){
          this.selectedGroup = {description: e.description, id: e.id, state: e.state , clasification: e.clasification.id}
          console.log(this.selectedGroup)
        }
      })
      }
     
  }


  opengroupModal() {
    const modalElement = document.getElementById('groupmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }}

      closemodal() {
          const modalElement = document.getElementById('groupmodal');
          if (modalElement) {
            const modal = bootstrap.Modal.getInstance(modalElement);
            if (modal) {
              modal.hide();
            }
          }
        }
   
}



