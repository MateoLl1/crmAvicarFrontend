import { Component, inject, input } from '@angular/core';
import { TableComponent } from "../../../../shared/components/table/table.component";
import { PointofsaleService } from '../../../../services/pointofsale.service';
import { get } from 'http';

@Component({
  selector: 'app-viewsales',
  standalone: true,
  imports: [TableComponent],
  templateUrl: './viewsales.component.html',
  styleUrl: './viewsales.component.css'
})
export class ViewsalesComponent {
  private pointsalesS = inject(PointofsaleService);
 data:any
 alldata:any
  ngOnInit(): void {
    this.getsales();
  }
  getsales(){
      this.pointsalesS.getSales().subscribe((sales:any) => {
        this.alldata=sales
      this.data=sales.map((sale:any) =>{
        // estado 0 inactivo, 1 pendiente, 2 cancelado , 3 anulado
        switch (sale.state) {
          case 0:
            sale.state = 'Inactivo';
            break;
          case 1:
            sale.state = 'Pendiente';
            break;
          case 2:
            sale.state = 'Cancelado';
            break;
          case 3:
            sale.state = 'Anulado';
            break;
        }
        let totalpagado: number = 0;
        if (sale.pay && Array.isArray(sale.pay)) {
          totalpagado = sale.pay.reduce((sum: number, payment: { money: number }) => sum + payment.money, 0);
        }

        return {
          id: sale.id,
          number: sale.number,
          customer: sale.client ? sale.client.name : 'Consumidor Final',
          employer: sale.employed ? sale.employed.name : 'Sin Asignar',
          date: new Date(sale.created_at).toLocaleDateString(),
          subtotal: sale.subtotal,
          tax: sale.tax,
          total: sale.total,
          totalpagado: totalpagado,
          state: sale.state,
        }

      });
    });
  }
}
