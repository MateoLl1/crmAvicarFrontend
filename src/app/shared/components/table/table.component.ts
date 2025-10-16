import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import {  DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import * as bootstrap from 'bootstrap';
import { environments } from '../../../../environments/environment';
@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, FormsModule,DragDropModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css',
})
export class TableComponent implements OnInit {
 
  /**
* id se usa para  poder darle orden a la tabla y ocultar los campos 
* Ejemplo: `id = 'usersTable'`
* 
* Se usa para definir el orden y los campos visibles en la tabla.
*/
  @Input() id = '';
   /**
* init se usa para iniciar los campos que se van a ver y dejar los demas ocultos
* Ejemplo: [init]="'id,name,value'" o [init]="columnas visibles"
*
* usar este formato para dar los campos visibles en la tabla
*/ 
  @Input() init: string = '';
  /**
  * pagination se usa para habilitar la paginación y el buscador en la tabla
  * datos necesarios para su uso lastpage 
  * Ejemplo: [pagination]="true"
  */
  @Input() pagination: boolean = false;
  @Input() lastpage: number = 0;
  @Input() data: any[] = [];
  @Input() multiSelect: boolean = false;

  @Output() buscarchange = new EventEmitter<any>();
  @Output() Siguiente = new EventEmitter<any>();
  @Output() Anterior = new EventEmitter<any>();
  @Output() All = new EventEmitter<any>();

  @Output() rowClicked = new EventEmitter<any>();
  @Output() filtersselected = new EventEmitter<any>();

   /**
  * el resultado de filtros sale por filtersselected($event)
  * datos necesarios para su uso type? por defecto select, field, label, value, options?
  * 
  */
  @Input() filters: {
    type?: 'select'| 'date';
    field: string;
    label: string;
    value: string;
    options?: any[];
  }[] = [];
  columnOrder: string[] = [];

  searchTerm = '';
  page: number = 1;
  selectedRow: number | null = null;
  selectedRows: number[] = []; 

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  hiddenColumns: Set<string> = new Set();

  ngOnChanges() {
     const savedHidden = localStorage.getItem(`hiddenColumns_${this.id}`);
  if (!savedHidden) {
    if(!this.init) return;
    const initialColumns = this.init.split(',').map(col => col.trim());
    if (this.data?.length > 0) {
      const allColumns = Object.keys(this.data[0]);
      allColumns.forEach(col => {
        if (!initialColumns.includes(col)) {
          this.hiddenColumns.add(col);
        }
      });
    }
  }

    if(this.multiSelect){
      this.selectedRows = [];
      this.rowClicked.emit([]);
    }else{
      this.selectedRow = null;
      this.rowClicked.emit(null);
    }
  }

ngOnInit() {
  const savedHidden = localStorage.getItem(`hiddenColumns_${this.id}`);
  const savedOrderStr = localStorage.getItem(`columnOrder_${this.id}`);
  if (savedHidden) {
    this.hiddenColumns = new Set(JSON.parse(savedHidden));
  }

  const currentColumns = this.data?.length > 0 ? Object.keys(this.data[0]) : [];

  let columnOrder: string[] = [];

  if (savedOrderStr) {
    columnOrder = JSON.parse(savedOrderStr);

    // Detectar columnas nuevas y añadirlas al final
    currentColumns.forEach(col => {
      if (!columnOrder.includes(col)) {
        columnOrder.push(col);
      }
    });
  } else {
    columnOrder = currentColumns;
  }

  this.columnOrder = columnOrder;

  // Guardar el nuevo order actualizado en localStorage
  localStorage.setItem(`columnOrder_${this.id}`, JSON.stringify(this.columnOrder));
}


isImage(value: any): boolean {
  if (!value || typeof value !== 'string') return false;
  return value.match(/\.(jpeg|jpg|gif|png|webp|bmp)$/i) !== null || value.startsWith('data:image');
}
getImageUrl(value: string): string {
  if (!value) return '';
  return `${environments.apiBaseUrl}/${value}`;
}

drop(event: any) {
  moveItemInArray(this.columnOrder, event.previousIndex, event.currentIndex);
  localStorage.setItem(`columnOrder_${this.id}`, JSON.stringify(this.columnOrder));
}


get columns(): string[] {
  if (this.columnOrder.length === 0 && this.data.length > 0) {
    this.columnOrder = Object.keys(this.data[0]);
  }
  return this.columnOrder;
}

moveColumn(oldIndex: number, newIndex: number) {
  if (newIndex < 0 || newIndex >= this.columnOrder.length) return;

  const moved = this.columnOrder.splice(oldIndex, 1)[0];
  this.columnOrder.splice(newIndex, 0, moved);

  localStorage.setItem(`columnOrder_${this.id}`, JSON.stringify(this.columnOrder));
}




  isVisible(column: string): boolean {
    return !this.hiddenColumns.has(column);
  }

  toggleColumn(column: string) {
    if (this.hiddenColumns.has(column)) {
      this.hiddenColumns.delete(column);
    } else {
      this.hiddenColumns.add(column);
    }
    localStorage.setItem(
      `hiddenColumns_${this.id}`,
      JSON.stringify([...this.hiddenColumns])
    );
  }

  buscar() {
    this.buscarchange.emit(this.searchTerm);
  }

  anterior() {
    this.page = this.page - 1;
    this.Anterior.emit(this.page);
  }

  siguiente() {
    this.page = this.page + 1;
    this.Siguiente.emit(this.page);
  }

  toggleAll() {
    this.All.emit();
  }

 

  clickrow(item: any, index: number) {
  if (this.multiSelect) {
    const idx = this.selectedRows.indexOf(index);
    if (idx > -1) {
      this.selectedRows.splice(idx, 1);
    } else {
      this.selectedRows.push(index);
    }
    this.rowClicked.emit(this.selectedRows.map(i => this.data[i]));
  } else {
    if (this.selectedRow === index) {
      this.selectedRow = null;
      this.rowClicked.emit(null);
    } else {
      this.selectedRow = index;
      this.rowClicked.emit(item);
    }
  }
}
selectAllRows() {
  this.selectedRows = this.data.map((_, i) => i);
  this.rowClicked.emit(this.selectedRows.map(i => this.data[i]));
}
openconfiguremodal(){
  const modalElement = document.getElementById('configureModal');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
}

clearSelection() {
  this.selectedRows = [];
  this.rowClicked.emit([]);
}

  sortData(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.data.sort((a: any, b: any) => {
      const valueA = a[column] ?? '';
      const valueB = b[column] ?? '';

      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return this.sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
      } else {
        return this.sortDirection === 'asc'
          ? valueA.toString().localeCompare(valueB.toString())
          : valueB.toString().localeCompare(valueA.toString());
      }
    });
  }

  applyFilters() {
    const filtersToSend: any = {};

    this.filters.forEach((f: any) => {
      if (f.value && f.value !== '') {
        filtersToSend[f.field] = f.value;
      }
    });
    this.filtersselected.emit(filtersToSend)
  }
}
