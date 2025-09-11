import { Component, EventEmitter, Output } from '@angular/core';
import { MatIcon } from "@angular/material/icon";

@Component({
  selector: 'app-action-tool-bar',
  standalone: true,
  imports: [MatIcon],
  templateUrl: './action-tool-bar.component.html',
  styleUrl: './action-tool-bar.component.css'
})
export class ActionToolBarComponent {

 @Output() new = new EventEmitter<void>();
  @Output() edit = new EventEmitter<void>();
  @Output() print = new EventEmitter<void>();
  @Output() delete = new EventEmitter<void>();

  onNew() { this.new.emit(); }
  onEdit() { this.edit.emit(); }
  onPrint() { this.print.emit(
    
  ); }
  onDelete() { this.delete.emit(); }

}
