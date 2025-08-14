import { Component, Input  } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css'
})
export class ModalComponent {
  @Input() modalId = 'genericModal';
  @Input() title = 'Modal Title';
  @Input() buttons: { label: string; type: string; class?: string }[] = [];
  @Input() tableData: { id?: number; values: string[] }[] = [];
  @Input() tableHeaders: string[] = [];
}



