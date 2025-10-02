import { Component, inject } from '@angular/core';
import { CreatesubgroupComponent } from "../groups/createsubgroup/createsubgroup.component";
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { SubGroupService } from '../../../services/sub-group.service';
import { SubGroupModel } from '../../../models/sub_group.model';
import * as bootstrap from 'bootstrap';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-subgroups',
  standalone: true,
  imports: [CreatesubgroupComponent, TableComponent, ActionToolBarComponent],
  templateUrl: './subgroups.component.html',
  styleUrl: './subgroups.component.css'
})
export class SubgroupsComponent {
    selectedsub:any = {description: "", id: "", state: "" , group: ""}
    editdata: SubGroupModel[] = [];
    private SubGrousS = inject(SubGroupService);
    lastpage:number = 1;
 subtada: {
    id: string;
    descripcion: string;
    estado: string;
    grupo: string;
  }[] = [];
  ngOnInit(): void {
this.Getsubgroups()
  
  }
Getsubgroups(search?:string,all?:boolean,page?:number) {
    this.SubGrousS.getAll({search,all,page}).subscribe((data:any) => {
      if(all == true){
        this.editdata = data
      }else{
        this.editdata = data.data
      }
       this.lastpage = data.last_page
      this.subtada = this.editdata.map((d:any) => ({
        descripcion: d.description ?? '',
        id: String(d.id ?? 0),
        estado: String(d.state ?? 0),
        grupo: d.group?.description ?? '',
      }));

      console.log(data);
    });
}
searchTerm: string = '';
  all: boolean = false;
  page: number = 1;
  buscar($event:any){
console.log()
    this.Getsubgroups($event)
  }
  siguente(event:number){
    this.Getsubgroups(this.searchTerm,this.all,event)
  }
  anterior(event:number){
      this.Getsubgroups(this.searchTerm,this.all,event)

   
  }
  toggleAll() {
    this.page = 1

    this.all = !this.all;
    this.Getsubgroups(this.searchTerm,this.all,this.page)

  }


        newsub(){
    this.selectedsub = {description: "", id: "", state: "" , group: ""}

        this.opensubModal()
      
  }
  delete(){
    if(this.selectedsub.id){
      this.SubGrousS.delete(this.selectedsub.id).subscribe((e)=>{
        Swal.fire({
          icon: 'success',
          title: 'Subgrupo eliminado',
          text: 'El subgrupo ha sido eliminado correctamente',
          showConfirmButton: false,
          timer: 1500,
      })})
      this.ngOnInit()
    }else{
      window.alert("Seleccione un subgrupo")}
  }
  editsub(){
    if(this.selectedsub.id != "" && this.selectedsub != null){
      this.opensubModal()
    }else{
       window.alert("Seleccione un subgrupo");
    }
  }
  opensubModal() {
    const modalElement = document.getElementById('subgroupmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  }
   rowclickedsub(event: any) {
  if(event == null){ 
  
    this.selectedsub = {description: "", id: "", state: "" , group: ""}
    }else{
       this.editdata.map((e:any)=>{

       if(e.id == event.id){
        this.selectedsub = {description: e.description, id: e.id, state: e.state , group: e.group.id}
        
      }
    })
    }
  
   
  
  }
    closemodal() {
            const modalElement = document.getElementById('subgroupmodal');
            if (modalElement) {
              const modal = bootstrap.Modal.getInstance(modalElement);
              if (modal) {
                modal.hide();
              }
            }
          }

  submitform(event:any){
    this.SubGrousS.create(event).subscribe((e)=>{

       Swal.fire({
                  icon: 'success',
                  title: 'subgrupo guardado exitosamente',
                  showConfirmButton: false,
                  timer: 2000
                })
                this.ngOnInit()
                 this.closemodal()
    })
  }
}
