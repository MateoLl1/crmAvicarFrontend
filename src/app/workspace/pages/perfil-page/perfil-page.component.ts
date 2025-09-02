import { Component } from '@angular/core';
import { UserComponent } from "../../components/user/user.component";
import { CompanyComponent } from "../../components/company/company.component";

@Component({
  selector: 'app-perfil-page',
  standalone: true,
  imports: [UserComponent, CompanyComponent],
  templateUrl: './perfil-page.component.html',
  styleUrl: './perfil-page.component.css'
})
export class PerfilPageComponent {

}
