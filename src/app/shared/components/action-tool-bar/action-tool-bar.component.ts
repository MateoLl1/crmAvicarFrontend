import { Component, EventEmitter, HostListener, inject, Input, Output } from '@angular/core';
import { MatIcon } from "@angular/material/icon";
import { ExelService } from '../../../services/exel.service';
import Swal from 'sweetalert2';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-action-tool-bar',
  standalone: true,
  imports: [MatIcon,CommonModule],
  templateUrl: './action-tool-bar.component.html',
  styleUrl: './action-tool-bar.component.css'
})
export class ActionToolBarComponent {
@Input() Actions: boolean = false;

@Input() datatoexport: any;
private excelService = inject(ExelService);
 @Output() new = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();
  @Output() import = new EventEmitter<void>();

  onNew() { this.new.emit(); }
  onEdit() { this.edit.emit(); }
 
  onDelete() { this.delete.emit(); }
openDropdown = false;

  print() {
    if(this.datatoexport){

      this.excelService.exportToExcel(this.datatoexport, 'datos exportados');
    }else{
      Swal.fire('No hay datos para exportar','No se han cargado datos para exportar a excel','info');
    }
  }
  onimport(){
    this.import.emit();
  }


toggleDropdown() {
  this.openDropdown = !this.openDropdown;
}


// opcional: cerrar si clicas fuera
@HostListener('document:click', ['$event'])
onClickOutside(event: MouseEvent) {
  const target = event.target as HTMLElement;
  if (!target.closest('.btn-group')) {
    this.openDropdown = false;
  }}
}
