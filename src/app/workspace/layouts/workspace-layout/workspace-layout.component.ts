import { ChangeDetectionStrategy, Component } from '@angular/core';
import {MatSidenavModule} from '@angular/material/sidenav';
import { LogoTextComponent } from "../../../shared/components/logo-text/logo-text.component";
import { MatIconModule } from '@angular/material/icon';
import {MatListModule} from '@angular/material/list';


@Component({
  selector: 'app-workspace-layout',
  standalone: true,
  imports: [MatSidenavModule, LogoTextComponent,MatIconModule,MatListModule],
  templateUrl: './workspace-layout.component.html',
  styleUrl: './workspace-layout.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WorkspaceLayoutComponent {

}
