import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { CreateitemComponent } from "./createitem/createitem.component";
import * as bootstrap from 'bootstrap';
import { ItemsService } from '../../../services/items.service';
import { MatIcon } from "@angular/material/icon";
import { ViewCustomFilesComponent } from "./view-custom-files/view-custom-files.component";
import { json } from 'stream/consumers';

@Component({
  selector: 'app-items',
  standalone: true,
  imports: [TableComponent, ActionToolBarComponent, CreateitemComponent, MatIcon, ViewCustomFilesComponent],
  templateUrl: './items.component.html',
  styleUrl: './items.component.css'
})
export class ItemsComponent implements OnInit {
  itemSelected:any = null
datatable:any = []
all = false
page = 1
endpage = 1
scherch = ''
  ngOnInit(): void {
   this.GetItems({all:this.all})
  }

  GetItems({all = false, page = 1, search = ''} : {all?:boolean, page?:number, search?:string}){
    this.itemS.getAll({all, page, search}).subscribe((e:any)=>{
      if(!all){

        this.data = e.data
      }else{
        this.data = e
      }
      this.datatable = this.data.map((item:any)=>{
        return {
          id: item.id,
          name: item.name,
          price: item.price,
          amount: item.amount,
          description: item.description,
          state: item.state === 1 ? 'Activo' : 'Inactivo',
          subgroup: item.subgroup.description,
          tasa:item.taxes.description
        }
      })
      this.page = e.current_page
      this.endpage = e.last_page
    })
  }
buscar(event:any){
  this.GetItems({search:event})
}
allbuton(event:any){
  this.all = !this.all 
  this.GetItems({all:this.all})
}
  siguiente(event:any){
 this.GetItems({page:event})
  }
  anterior(event:any){
 this.GetItems({page:event})

  }
  viewcustomfiles(){
    const modalElement = document.getElementById('customfieldsmodal');
    if(this.itemSelected){
      if(!this.itemSelected.customfields){
        return alert("El item no tiene campos personalizados")
      }
 if (modalElement) {


      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
    }else{
      alert("Seleccione un item")
    }
   
  }

  rowselected(e:any){
    if(e !== null){
    this.itemSelected = this.data.find((item:any)=> item.id === e.id) 
    if (typeof this.itemSelected.customfields === 'string') {
  this.itemSelected.customfields = JSON.parse(this.itemSelected.customfields || '[]');
} else if (!Array.isArray(this.itemSelected.customfields)) {
  this.itemSelected.customfields = [];
}
  
    }else{
      this.itemSelected = null
    }


  }

  private itemS = inject(ItemsService)
  data:any = [
   
  ]
  
  edit(){
    if(this.itemSelected){
      this.openmodal()
    }else{
      alert("Seleccione un item")
    }
  }
  new(){
    this.itemSelected = null;
    this.openmodal()
  }
    openmodal(){

const modalElement = document.getElementById('itemmodal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
    }

    delete(){
      if(this.itemSelected){
        this.itemS.delete(this.itemSelected.id).subscribe((e:any)=>{
          this.GetItems({all:this.all, page:this.page, search:this.scherch})
        })
      }else{
        alert("Seleccione un item")
      }
    }
 

}
