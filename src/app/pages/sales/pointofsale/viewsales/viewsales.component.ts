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
      this.data=sales.filter((sale:any) => sale.type === 1).map((sale:any) =>{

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
          totalpagado = sale.pay.reduce((sum: number, payment: { money: number | string }) => sum + Number(payment.money), 0);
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

      })
    });
  }
  gettotales(){
    let totalventas=0;
    for (let i = 0; i < this.data?.length; i++) {
      totalventas += parseFloat(this.data[i].total) ;
    }
    return totalventas.toFixed(2);
  }
}
