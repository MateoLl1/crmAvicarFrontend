import { Routes } from "@angular/router";
import { SharedLayoutComponent } from "../layouts/shared-layout/shared-layout.component";
import { AuthLayoutComponent } from "../../auth/layouts/auth-layout/auth-layout.component";
import { AppThemePageComponent } from "../pages/app-theme-page/app-theme-page.component";


export const sharedRoutes: Routes = [
  {
    path: '',
    component: AuthLayoutComponent,
    children: [
      { path: '', redirectTo: 'ui', pathMatch: 'full' },
      { path: 'ui', component: AppThemePageComponent },
      { path: '**', redirectTo: 'ui' }

    ]
  },

]


export default sharedRoutes;
