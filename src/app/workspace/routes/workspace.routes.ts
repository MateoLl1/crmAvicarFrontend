import { Routes } from "@angular/router";
import { WorkspaceLayoutComponent } from "../layouts/workspace-layout/workspace-layout.component";
import { HomePageComponent } from "../pages/home-page/home-page.component";

import { PerfilPageComponent } from "../pages/perfil-page/perfil-page.component";
import { LeadSourcesPageComponent } from "../pages/lead-sources-page/lead-sources-page.component";
import { ChatsPageComponent } from "../pages/chats-page/chats-page.component";
import { LeadsPageComponent } from "../pages/leads-page/leads-page.component";
import { ChatSettingsPageComponent } from "../pages/chat-settings/pages/chat-settings-page.component";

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

      { path: '**', redirectTo: 'dashboard' }
    ]
  }
];

export default workspaceRoutes;
