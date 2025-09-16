import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from '../../../../shared/components/table/table.component';
import { ActionToolBarComponent } from '../../../../shared/components/action-tool-bar/action-tool-bar.component';
import { CreatepricelevelComponent } from './createpricelevel/createpricelevel.component';
import * as bootstrap from 'bootstrap';
import { PricingService } from '../../../../services/pricing.service';
@Component({
  selector: 'app-pricelevel',
  standalone: true,
  imports: [ActionToolBarComponent, CreatepricelevelComponent, TableComponent],
  templateUrl: './pricelevel.component.html',
  styleUrl: './pricelevel.component.css',
})
export class PricelevelComponent implements OnInit {
  private pricingS = inject(PricingService);
  data: any = [];
  ngOnInit(): void {
    this.pricingS.getpricelevels().subscribe((data: any) => {
      this.data = data;
    });
  }
  formSubmit($event: any) {
    this.pricingS.createpricelevel($event).subscribe((data) => {
      this.data.push(data);
      var myModalEl = document.getElementById('pricelevelmodal');
      var modal = bootstrap.Modal.getInstance(myModalEl!);
      modal?.hide();
    });
  }
  openmodal() {
    var myModal = new bootstrap.Modal(
      document.getElementById('pricelevelmodal')!,
      {
        keyboard: false,
      }
    );
    myModal.show();
  }
}
