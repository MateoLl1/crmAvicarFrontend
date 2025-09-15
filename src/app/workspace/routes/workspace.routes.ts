import { Routes } from "@angular/router";
import { WorkspaceLayoutComponent } from "../layouts/workspace-layout/workspace-layout.component";
import { HomePageComponent } from "../pages/home-page/home-page.component";

import { PerfilPageComponent } from "../pages/perfil-page/perfil-page.component";

export const workspaceRoutes: Routes = [
  {
    path: '',
    component: WorkspaceLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

      { path: 'dashboard', component: HomePageComponent },
      { path: 'profile', component: PerfilPageComponent },

      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];

export default workspaceRoutes;
