import { Component, inject, OnInit } from '@angular/core';
import { UserComponent } from "../../components/user/user.component";
import { CompanyComponent } from "../../components/company/company.component";
import { AuthService } from '../../../core/services/auth/auth.service';

@Component({
  selector: 'app-perfil-page',
  standalone: true,
  imports: [UserComponent, CompanyComponent],
  templateUrl: './perfil-page.component.html',
  styleUrls: ['./perfil-page.component.css']
})
export class PerfilPageComponent implements OnInit {

  twoFactorEnabled = false;

  private authService = inject(AuthService);

  ngOnInit(): void {
    const cached = this.authService.getCurrentUserValue();
    if (cached) {
      this.twoFactorEnabled = !!cached.two_factor_enabled;
    }
    this.authService.loadCurrentUser().subscribe({
      next: (user) => this.twoFactorEnabled = !!user.two_factor_enabled,
      error: (err) => console.error('No se pudo obtener el usuario:', err),
    });
  }

  onToggleChange(checked: boolean) {
    const prev = this.twoFactorEnabled;
    this.twoFactorEnabled = checked;
    this.authService.toggleTwoFactor(checked).subscribe({
      error: () => {
        const user = this.authService.getCurrentUserValue();
        this.twoFactorEnabled = user ? !!user.two_factor_enabled : prev;
      },
    });
  }
}
