import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {ActivatedRoute, Router, RouterOutlet} from '@angular/router';

@Component({
  selector: 'app-schedule-page',
  standalone: true,
  imports: [
    RouterOutlet,
    MatIconModule
  ],
  templateUrl: './schedule-page.component.html',
  styleUrl: './schedule-page.component.css'
})
export class SchedulePageComponent {
  constructor(private router: Router, private route: ActivatedRoute, ) {}

  goToCreate() {
    this.router.navigate(['create'], { relativeTo: this.route });
  }

  goToAssign() {
    this.router.navigate(['assign'], { relativeTo: this.route });
  }
}
