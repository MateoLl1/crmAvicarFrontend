import { Routes } from "@angular/router";
import { WorkspaceLayoutComponent } from "../layouts/workspace-layout/workspace-layout.component";
import { HomePageComponent } from "../pages/home-page/home-page.component";

import { PerfilPageComponent } from "../pages/perfil-page/perfil-page.component";
import { LeadSourcesPageComponent } from "../pages/lead-sources-page/lead-sources-page.component";
import { ChatsPageComponent } from "../pages/chats-page/chats-page.component";
import { LeadsPageComponent } from "../pages/leads-page/leads-page.component";
import { EmployersComponent } from "../../pages/humanresources/employers/employers.component";
import { CustomerComponent } from "../../pages/sales/customer/customer.component";
import { ItemsComponent } from "../../pages/inventory/items/items.component";
import { ClasificationComponent } from "../../pages/inventory/clasification/clasification.component";
import { GroupsComponent } from "../../pages/inventory/groups/groups.component";
import { SubgroupsComponent } from "../../pages/inventory/subgroups/subgroups.component";
import { TypetaxesComponent } from "../../pages/inventory/typetaxes/typetaxes.component";
import { TaxesComponent } from "../../pages/inventory/taxes/taxes.component";
import { PricingComponent } from "../../pages/inventory/pricing/pricing.component";
import { MenuSaleFunnelsComponent } from "../../components/menu-sale-funnels/menu-sale-funnels.component";
import {SchedulePageComponent} from '../pages/schedule-page/schedule-page.component';
import {AssignComponent} from '../pages/schedule-page/assig/assign.component';
import {CreateComponent} from '../pages/schedule-page/create/create.component';
import {ScheduleDetailComponent} from '../../pages/process/schedules/schedule-detail/schedule-detail.component';

export const workspaceRoutes: Routes = [
  {
    path: '',
    component: WorkspaceLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      { path: 'dashboard', component: HomePageComponent },
      { path: 'profile', component: PerfilPageComponent },
      { path: 'lead', component: LeadsPageComponent },
      { path: 'lead-source', component: LeadSourcesPageComponent },
      { path: 'chats', component: ChatsPageComponent },
      { path: 'employeds', component: EmployersComponent },
      { path: 'customers', component: CustomerComponent },
      { path: 'classification', component: ClasificationComponent},
      { path: 'group', component: GroupsComponent},
      { path: 'subgroup', component: SubgroupsComponent},
      { path: 'items', component: ItemsComponent},
      { path: 'typetaxes', component: TypetaxesComponent},
      { path: 'taxes', component: TaxesComponent},
      {path:'pricelevels',component:PricingComponent},

      {path: 'schedules', component: SchedulePageComponent,},
      { path: 'schedules/create', component: CreateComponent },
      { path: 'schedules/assign', component: AssignComponent },
      { path: 'schedules/create/:id', component: ScheduleDetailComponent },

      {path:'salesfunnel',component:MenuSaleFunnelsComponent},

      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];

export default workspaceRoutes;
