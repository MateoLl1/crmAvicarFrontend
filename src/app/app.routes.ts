// src/app/app.routes.ts
import { Routes } from '@angular/router';
import {TypeProcessesComponent} from './pages/administration/type-processes/type-processes.component';
import {AmountsComponent} from './pages/operation/amounts/amounts.component';
import {CollaboratorsComponent} from './pages/administration/collaborators/collaborators.component';
import {DeparturesComponent} from './pages/process/departures/departures.component';
import {FrequenciesComponent} from './pages/operation/frequencies/frequencies.component';
import {IdTypesComponent} from './pages/operation/id-types/id-types.component';
import {JobsComponent} from './pages/administration/jobs/jobs.component';
import {KpiTypesComponent} from './pages/operation/kpi-types/kpi-types.component';
import {PrioritiesComponent} from './pages/operation/priorities/priorities.component';
import {ProcessLevelsComponent} from './pages/administration/process-levels/process-levels.component';
import {ProcessManagersComponent} from './pages/administration/process-managers/process-managers.component';
import {RequirementsComponent} from './pages/operation/requirements/requirements.component';
import {StatesComponent} from './pages/operation/states/states.component';
import {TaskCategoriesComponent} from './pages/operation/task-categories/task-categories.component';
import {TicketsComponent} from './pages/process/tickets/tickets.component';
import {RiskComponent} from './pages/operation/risk/risk.component';
import {FunnelCategoriesComponent} from './pages/operation/funnel-categories/funnel-categories.component';
import {SaleFunnelsComponent} from './pages/sale-funnel/sale-funnels/sale-funnels.component';
import {MenuSaleFunnelsComponent} from './components/menu-sale-funnels/menu-sale-funnels.component';
import {LeadsComponent} from './pages/sale-funnel/leads/leads.component';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';
import { ItemsComponent } from './pages/inventory/items/items.component';
import { group } from 'console';
import { GroupsComponent } from './pages/inventory/groups/groups.component';
import { SubgroupsComponent } from './pages/inventory/subgroups/subgroups.component';
import { ClasificationComponent } from './pages/inventory/clasification/clasification.component';
import { TaxesComponent } from './pages/inventory/taxes/taxes.component';
import { TypetaxesComponent } from './pages/inventory/typetaxes/typetaxes.component';
import { PricingComponent } from './pages/inventory/pricing/pricing.component';
import { CustomerComponent } from './pages/sales/customer/customer.component';
import { EmployersComponent } from './pages/humanresources/employers/employers.component';
import { PointofsaleComponent } from './pages/sales/pointofsale/pointofsale.component';
import { ViewsalesComponent } from './pages/sales/pointofsale/viewsales/viewsales.component';
import { ViewproformaComponent } from './pages/sales/pointofsale/viewproforma/viewproforma.component';
import {ScheduleListComponent} from './pages/process/schedules/schedule-list/schedule-list.component';
import {ScheduleDetailComponent} from './pages/process/schedules/schedule-detail/schedule-detail.component';

export const routes: Routes = [


  {
    path: 'auth',
    loadChildren: () => import('./auth/routes/auth.routes').then(m => m.default),
    canActivate: [guestGuard]
  },

  {
    path: 'home',
    loadChildren: () => import('./workspace/routes/workspace.routes').then(m => m.default),
    canActivate: [authGuard]
  },

  {
    path: 'shared',
    loadChildren: () => import('./shared/routes/shared.routes').then(m => m.default),
  },


  //customer
  {path:'sales/customers',component:CustomerComponent},
  // employers
   {path:"human_resources/employers",component:EmployersComponent},
  // items
   {path:"inventory/items",component:ItemsComponent},
   {path:"inventory/groups",component:GroupsComponent},
   {path:"inventory/subgroups",component:SubgroupsComponent},
   {path:"inventory/clasification",component:ClasificationComponent},
   {path:'inventory/taxes',component:TaxesComponent},
   {path:'inventory/typetaxes',component:TypetaxesComponent},
   // price level y discount
   {path:'inventory/pricing',component:PricingComponent},

//customer
{path:'sales/customers',component:CustomerComponent},
// punto de venta 
{path:'sales/facturas',component:ViewsalesComponent},
{path:'sales/proformas',component:ViewproformaComponent},
{path:'sales/pointofsale/post',component:PointofsaleComponent},


   // employers
   {path:"human_resources/employers",component:EmployersComponent},
  // items
   {path:"inventory/items",component:ItemsComponent},
   {path:"inventory/groups",component:GroupsComponent},
   {path:"inventory/subgroups",component:SubgroupsComponent},
   {path:"inventory/clasification",component:ClasificationComponent},
   {path:'inventory/taxes',component:TaxesComponent},
   {path:'inventory/typetaxes',component:TypetaxesComponent},
   // price level y discount
   {path:'inventory/pricing',component:PricingComponent},



    // TODO Rutas temporales
  { path: 'administration/collaborators', component: CollaboratorsComponent },
  { path: 'administration/process-levels', component: ProcessLevelsComponent },
  { path: 'administration/process-managers', component: ProcessManagersComponent },
  { path: 'administration/type-processes', component: TypeProcessesComponent },
  { path: 'administration/jobs', component: JobsComponent },
  { path: 'operation/amounts', component: AmountsComponent },
  { path: 'operation/frequencies', component: FrequenciesComponent },
  { path: 'operation/id-types', component: IdTypesComponent },
  { path: 'operation/kpi-types', component: KpiTypesComponent },
  { path: 'operation/priorities', component: PrioritiesComponent },
  { path: 'operation/task-categories', component: TaskCategoriesComponent },
  { path: 'operation/states', component: StatesComponent },
  { path: 'operation/requirements', component: RequirementsComponent },
  { path: 'operation/risks', component: RiskComponent },
  { path: 'operation/funnel-categories', component: FunnelCategoriesComponent },

  { path: 'process/departures', component: DeparturesComponent },
  { path: 'process/tickets', component: TicketsComponent },
  { path: 'sale-funnel/sale-funnels', component: MenuSaleFunnelsComponent },

  { path: 'sale-funnel/sale-funnels/:id', component: SaleFunnelsComponent },
  { path: 'sale-funnel/sale-funnels/:id/leads', component: LeadsComponent },

  { path: 'process/schedules', component: ScheduleListComponent },
  { path: 'process/schedules/:id', component: ScheduleDetailComponent },


  { path: '', pathMatch: 'full', redirectTo: 'auth' },
  { path: '**', redirectTo: 'auth' },


];


