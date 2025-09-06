import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, input, Output, ViewChild } from '@angular/core';
import {MatPaginator, MatPaginatorModule, PageEvent} from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';


@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule,MatTableModule,MatPaginatorModule ],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css'
})
export class TableComponent {
  @Input()  data:any[] = [];


  
  @Output()  rowClicked = new EventEmitter<any>();
    get columns(): string[] {
    return this.data.length > 0 ? Object.keys(this.data[0]) : [];
  }
selectedRow: number | null = null;
  clickrow(item:any , index:number){
     if(this.selectedRow === index){
      this.selectedRow = null
     }else{
     this.selectedRow = index;
    this.rowClicked.emit(item);


     }
  }
 

}
