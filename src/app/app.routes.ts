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
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [

  {
    path: 'shared',
    loadChildren: () => import('./shared/routes/shared.routes').then(m => m.default),
  },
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

  { path: 'process/departures', component: DeparturesComponent },
  { path: 'process/tickets', component: TicketsComponent },


  { path: '', pathMatch: 'full', redirectTo: 'shared' },
  { path: '**', redirectTo: 'shared' },
];


