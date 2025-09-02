import { Routes } from "@angular/router";
import { WorkspaceLayoutComponent } from "../layouts/workspace-layout/workspace-layout.component";
import { HomePageComponent } from "../pages/home-page/home-page.component";
import { ProcesosProcedimientosPageComponent } from "../pages/procesos-procedimientos-page/procesos-procedimientos-page.component";
import { CrmPageComponent } from "../pages/crm-page/crm-page.component";
import { EmbudoVentasPageComponent } from "../pages/embudo-ventas-page/embudo-ventas-page.component";
import { RedesSocialesPageComponent } from "../pages/redes-sociales-page/redes-sociales-page.component";
import { GoogleWebPageComponent } from "../pages/google-web-page/google-web-page.component";
import { BibliotecaPageComponent } from "../pages/biblioteca-page/biblioteca-page.component";
import { DocumentacionPageComponent } from '../pages/documentacion-page/documentacion-page.component';
import { PerfilPageComponent } from "../pages/perfil-page/perfil-page.component";

export const workspaceRoutes: Routes = [
  {
    path: '',
    component: WorkspaceLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      { path: 'dashboard', component: HomePageComponent },
      { path: 'procesos-procedimientos', component: ProcesosProcedimientosPageComponent },
      { path: 'crm', component: CrmPageComponent },
      { path: 'embudo-ventas', component: EmbudoVentasPageComponent },
      { path: 'redes-sociales', component: RedesSocialesPageComponent },
      { path: 'google-web', component: GoogleWebPageComponent },
      { path: 'biblioteca', component: BibliotecaPageComponent },
      { path: 'documentacion', component: DocumentacionPageComponent },
      { path: 'profile', component: PerfilPageComponent },

      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];

export default workspaceRoutes;
