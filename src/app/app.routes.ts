import { Routes } from '@angular/router';
import {TypeProcessesComponent} from './pages/administration/type-processes/type-processes.component';
import {AmountsComponent} from './pages/operation/amounts/amounts.component';

export const routes: Routes = [
  // TODO Rutas temporales
  { path: 'administration/type-processes', component: TypeProcessesComponent },
  { path: 'operation/amounts', component: AmountsComponent },

];
