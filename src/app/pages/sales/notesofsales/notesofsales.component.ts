import { Component, inject } from '@angular/core';
import { TableComponent } from "../../../shared/components/table/table.component";
import { NoteofsaleService } from '../services/noteofsale.service';
import { CreatecustomerComponent } from "../customer/createcustomer/createcustomer.component";
import { filter } from 'rxjs';

@Component({
  selector: 'app-notesofsales',
  standalone: true,
  imports: [TableComponent],
  templateUrl: './notesofsales.component.html',
  styleUrl: './notesofsales.component.css'
})
export class NotesofsalesComponent {
  data: any[] = [];
   private noteofsaS = inject(NoteofsaleService);
    date = new Date().toISOString().split('T')[0];
    search: string = '';
  ngOnInit(): void {
   this.buscarNotas(this.search,this.date,this.date);
  }
  buscarNotas(search: string , dateinit:string ,dateend:string){
  this.noteofsaS.getAllNotesofsales({ dateend: dateend,dateinit: dateinit, search: search }).subscribe((data:any) => {
      this.data = data.map((item: any) => {
      
        return {
          id: item.id,
          customerd: item.customer ? item.customer.name : 'N/A',
          customerid: item.customer ? item.customer.idnumber : 'N/A',
          employer: item.employed ? item.employed.name + ' ' + item.employed.lastname : 'N/A',
          typeincomeexpenditur: item.typeincomeexpenditure ? item.typeincomeexpenditure.description : 'N/A',
          date: item.date ? new Date(item.date).toLocaleDateString() : 'N/A',
          time: item.time ? item.time : 'N/A',
          sale_serial: item.sales ? item.sales.number : 'N/A',
            ...item,
          
        };
      });
    });
  }
  buscar($event: any) {
    this.buscarNotas(this.search,$event.dateinit,$event.dateend);
  }
  gettotal(): number {
    const total =  this.data.reduce((acc, item) => {
      return item.asc_desc ? acc + Number(item.value) : acc - Number(item.value);
    }, 0) ;

    
    return (total).toFixed(2) ;
  }

}
