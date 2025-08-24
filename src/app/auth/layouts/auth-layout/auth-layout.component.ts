import { Component, AfterViewInit, ChangeDetectorRef, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
  trigger, transition, style, animate, query, group
} from '@angular/animations';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './auth-layout.component.html',
  styleUrls: ['./auth-layout.component.css'],
  animations: [
    trigger('routeAnimations', [
      transition('login => register, register => login', [
        style({ position: 'relative' }),
        query(':enter, :leave', [
          style({ position: 'absolute', top: 0, left: 0, width: '100%' }),
        ], { optional: true }),
        group([
          query(':leave', [
            animate('300ms ease-out', style({ opacity: 0, transform: 'translateX(-50px)' })),
          ], { optional: true }),
          query(':enter', [
            style({ opacity: 0, transform: 'translateX(50px)' }),
            animate('300ms ease-out', style({ opacity: 1, transform: 'translateX(0)' })),
          ], { optional: true }),
        ]),
      ]),
    ]),
  ],
})
export class AuthLayoutComponent implements AfterViewInit {
  @ViewChild(RouterOutlet) outlet?: RouterOutlet;

  // estado estable; evita 'undefined'
  animationState: 'login' | 'register' | '' = '';

  constructor(private cd: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    // primer valor después del render inicial
    queueMicrotask(() => {
      this.animationState = this.outlet?.activatedRouteData?.['animation'] ?? '';
      this.cd.detectChanges();
    });
  }

  onActivate(outlet: RouterOutlet) {
    // cada vez que cambia la ruta hija
    queueMicrotask(() => {
      this.animationState = outlet.activatedRouteData?.['animation'] ?? '';
      this.cd.detectChanges();
    });
  }
}
