import { Routes } from '@angular/router';
import {TypeProcessesComponent} from './pages/administration/type-processes/type-processes.component';
import {AmountsComponent} from './pages/operation/amounts/amounts.component';
import {CollaboratorsComponent} from './pages/administration/collaborators/collaborators.component';
import {DeparturesComponent} from './pages/process/departures/departures.component';
import {FrequenciesComponent} from './pages/operation/frequencies/frequencies.component';

export const routes: Routes = [
  // TODO Rutas temporales
  { path: 'administration/collaborators', component: CollaboratorsComponent },

  { path: 'operation/amounts', component: AmountsComponent },
  { path: 'operation/frequencies', component: FrequenciesComponent },

  { path: 'process/departures', component: DeparturesComponent },

];
