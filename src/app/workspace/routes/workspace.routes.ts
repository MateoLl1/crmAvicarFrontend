import { Routes } from '@angular/router';
import { WorkspaceLayoutComponent } from '../layouts/workspace-layout/workspace-layout.component';
import { HomePageComponent } from '../pages/home-page/home-page.component';

import { PerfilPageComponent } from '../pages/perfil-page/perfil-page.component';
import { LeadSourcesPageComponent } from '../pages/lead-sources-page/lead-sources-page.component';
import { ChatsPageComponent } from '../pages/chats-page/chats-page.component';
import { LeadsPageComponent } from '../pages/leads-page/leads-page.component';
import { EmployersComponent } from '../../pages/humanresources/employers/employers.component';
import { CustomerComponent } from '../../pages/sales/customer/customer.component';
import { ItemsComponent } from '../../pages/inventory/items/items.component';
import { ClasificationComponent } from '../../pages/inventory/clasification/clasification.component';
import { GroupsComponent } from '../../pages/inventory/groups/groups.component';
import { SubgroupsComponent } from '../../pages/inventory/subgroups/subgroups.component';
import { TypetaxesComponent } from '../../pages/inventory/typetaxes/typetaxes.component';
import { TaxesComponent } from '../../pages/inventory/taxes/taxes.component';
import { PricingComponent } from '../../pages/inventory/pricing/pricing.component';
import { MenuSaleFunnelsComponent } from '../../components/menu-sale-funnels/menu-sale-funnels.component';
import { SchedulePageComponent } from '../pages/schedule-page/schedule-page.component';
import { AssignComponent } from '../pages/schedule-page/assig/assign.component';
import { CreateComponent } from '../pages/schedule-page/create/create.component';
import { ScheduleDetailComponent } from '../../pages/process/schedules/schedule-detail/schedule-detail.component';
import { PointofsaleComponent } from '../../pages/sales/pointofsale/pointofsale.component';
import { ViewproformaComponent } from '../../pages/sales/pointofsale/viewproforma/viewproforma.component';
import { ViewsalesComponent } from '../../pages/sales/pointofsale/viewsales/viewsales.component';
import { NotesofsalesComponent } from '../../pages/sales/notesofsales/notesofsales.component';
import { CreatenoteofsaleComponent } from '../../pages/sales/notesofsales/createnoteofsale/createnoteofsale.component';
import { ChatSettingsPageComponent } from '../pages/chat-settings/pages/chat-settings-page.component';

export const workspaceRoutes: Routes = [
  {
    path: '',
    component: WorkspaceLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      { path: 'dashboard', component: HomePageComponent },
      { path: 'tablas', component: ChatSettingsPageComponent },
      { path: 'profile', component: PerfilPageComponent },
      { path: 'lead', component: LeadsPageComponent },
      { path: 'lead-source', component: LeadSourcesPageComponent },
      { path: 'chats', component: ChatsPageComponent },
      { path: 'sales/customers', component: CustomerComponent },
      // employers
      { path: 'human_resources/employers', component: EmployersComponent },
      // items
      { path: 'inventory/items', component: ItemsComponent },
      { path: 'inventory/groups', component: GroupsComponent },
      { path: 'inventory/subgroups', component: SubgroupsComponent },
      { path: 'inventory/clasification', component: ClasificationComponent },
      { path: 'inventory/taxes', component: TaxesComponent },
      { path: 'inventory/typetaxes', component: TypetaxesComponent },
      // price level y discount
      { path: 'inventory/pricing', component: PricingComponent },

      //customer
      { path: 'sales/customers', component: CustomerComponent },
      // punto de venta
      { path: 'sales/facturas', component: ViewsalesComponent },
      { path: 'sales/proformas', component: ViewproformaComponent },
      { path: 'sales/pointofsale/post', component: PointofsaleComponent },
      {path:'sales/noteofsale/post',component:CreatenoteofsaleComponent},
      {path:'sales/noteofsale',component:NotesofsalesComponent},



      // employers
      { path: 'human_resources/employers', component: EmployersComponent },
      // items
      { path: 'inventory/items', component: ItemsComponent },
      { path: 'inventory/groups', component: GroupsComponent },
      { path: 'inventory/subgroups', component: SubgroupsComponent },
      { path: 'inventory/clasification', component: ClasificationComponent },
      { path: 'inventory/taxes', component: TaxesComponent },
      { path: 'inventory/typetaxes', component: TypetaxesComponent },
      // price level y discount
      { path: 'inventory/pricing', component: PricingComponent },

      { path: 'schedules', component: SchedulePageComponent },
      { path: 'schedules/create', component: CreateComponent },
      { path: 'schedules/assign', component: AssignComponent },
      { path: 'schedules/create/:id', component: ScheduleDetailComponent },

      { path: 'salesfunnel', component: MenuSaleFunnelsComponent },

      { path: '**', redirectTo: 'dashboard' },
    ],
  },
];

export default workspaceRoutes;
