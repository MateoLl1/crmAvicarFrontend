import { Component } from '@angular/core';
import { RouterOutlet } from "../../../../../node_modules/@angular/router/index";

@Component({
  selector: 'app-shared-layout',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './shared-layout.component.html',
  styleUrl: './shared-layout.component.css'
})
export class SharedLayoutComponent {

}
