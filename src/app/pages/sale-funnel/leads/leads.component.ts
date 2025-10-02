import { Component, inject, OnInit } from '@angular/core';
import { MatIcon } from "@angular/material/icon";
import { ActionToolBarComponent } from "../../../shared/components/action-tool-bar/action-tool-bar.component";
import { TableComponent } from "../../../shared/components/table/table.component";
import { SaleFunnelService } from '../../../services/sale-funnel.service';
import { ActivatedRoute, Router } from '@angular/router';

import Swal from 'sweetalert2';
import {MenuSaleFunnelsComponent} from '../../../components/menu-sale-funnels/menu-sale-funnels.component';
import {NgIf} from '@angular/common';
import {FunnelStageModel} from '../../../models/funnel-stage.model';

@Component({
  selector: 'app-leads',
  standalone: true,
  imports: [MatIcon, ActionToolBarComponent, TableComponent, MenuSaleFunnelsComponent, NgIf],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.css'
})
export class LeadsComponent implements OnInit {

  private leadsS = inject(SaleFunnelService);
  private saleFunnelService = inject(SaleFunnelService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  showEdition: boolean = false;

  funnelId!: number
  data: any[] = [];
  datatable: any[] = [];
  itemSelected: any = null;
  stages: FunnelStageModel[] = [];
  totalOpportunities: number = 0;

  page = 1;
  endpage = 1;
  search = '';
  all = false;

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.funnelId = +id;
        this.getLeads(this.funnelId);
      }
    });
  }

  getLeads(funnelId: number) {

      this.leadsS.opportunitiesByFunnel({  id: funnelId, page: this.page, search: this.search , state: '1', all: this.all }).subscribe((res: any) => {
        console.log(res);
        this.data = res.data;
        this.page = res.meta.current_page;
        this.endpage = res.meta.last_page;
        this.totalOpportunities = res.meta?.total_opportunities ?? 0;

      this.datatable = this.data.map((item: any) => {
        return {
          id: item.id,
          description: item.description,
          state: item.state === "1" ? "Active" : "Inactive",
          price: item.price ?? 0,
          funnel_name: item.funnel_name ?? '',
          // datos del lead
          lead_name: item.lead?.name ?? '',
          lead_email: item.lead?.email ?? '',
          lead_phone: item.lead?.phone ?? '',
          created_at: item.lead?.created_at
            ? new Date(item.lead.created_at).toLocaleDateString('es-ES')
            : '',
          // datos del funnel
          funnel_stage: item.funnelStage?.name ?? '',
          funnel_color: item.funnelStage?.color ?? '',
        };
      });

        console.log(this.datatable)

      });
  }

  All() {
    this.all = !this.all;
    this.getLeads(this.funnelId);
  }

  buscar(e: any) {
    this.search = e;
    this.page = 1;
    this.getLeads(this.funnelId);
  }

  siguiente() {
    this.page++;
    this.getLeads(this.funnelId);
  }

  anterior() {
    if (this.page > 1) {
      this.page--;
      this.getLeads(this.funnelId);
    }
  }

  onRowClicked(row: any) {
    this.itemSelected = row;
  }

  delete() {
    if (this.itemSelected) {
      Swal.fire({
        title: 'Are you sure?',
        text: "This will delete the lead!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!'
      }).then((result: any) => {
        if (result.isConfirmed) {
          this.leadsS.delete(this.itemSelected.id).subscribe(() => {
            Swal.fire('Deleted!', 'Lead deleted successfully', 'success');
            this.getLeads(this.funnelId);
          });
        }
      });
    }
  }

  toggleEdit() {
    this.showEdition = !this.showEdition;
  }

  getStageByFunnel(){
    this.saleFunnelService.stageBySaleFunnel(this.funnelId).subscribe({
      next: (response) => {
        this.stages = response.data;
      },
      error: (err) => {
        console.error('Error al cargar stages', err);
      }
    });
  }

  goToLeads() {
    this.router.navigate(['/sale-funnel/sale-funnels', this.funnelId, 'leads']);
  }
  goToSaleFunnel() {
    this.router.navigate(['/sale-funnel/sale-funnels', this.funnelId]);
  }
}
