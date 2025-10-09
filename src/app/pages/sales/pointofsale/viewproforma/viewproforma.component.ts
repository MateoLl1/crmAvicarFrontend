import { Component, inject } from '@angular/core';
import { TableComponent } from "../../../../shared/components/table/table.component";
import { PointofsaleService } from '../../../../services/pointofsale.service';

@Component({
  selector: 'app-viewproforma',
  standalone: true,
  imports: [TableComponent],
  templateUrl: './viewproforma.component.html',
  styleUrl: './viewproforma.component.css'
})
export class ViewproformaComponent {
  proinService = inject(PointofsaleService);
  ngOnInit(): void {
    this.proinService.getProformas().subscribe((data: any) => {
      this.data = data;
    });
  }

  data = [];
}
