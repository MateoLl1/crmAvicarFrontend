import { Component, Input } from '@angular/core';
import { TableComponent } from "../../../../shared/components/table/table.component";

@Component({
  selector: 'app-view-custom-files',
  standalone: true,
  imports: [TableComponent],
  templateUrl: './view-custom-files.component.html',
  styleUrl: './view-custom-files.component.css'
})
export class ViewCustomFilesComponent {
  @Input() list: any[] = []

}
