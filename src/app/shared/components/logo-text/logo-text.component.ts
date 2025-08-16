import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-logo-text',
  standalone: true,
  template: `
    <span id="logo-text" class="logo" [ngClass]="variantClass" [style.fontSize.px]="size">
      <span class="logo-part1">Smart</span><span class="logo-part2">View</span>
    </span>
  `,
  styles: [`
    #logo-text {
      font-family: 'Roboto', sans-serif !important; /* 🔒 Solo aquí Roboto */
      font-weight: 900 !important; /* Black: más grueso */
      display: inline-block;
      line-height: 1;
      text-align: center;
    }

    /* Variante para fondos claros */
    .color .logo-part1 { color: #0A2D5E; }
    .color .logo-part2 { color: #F4B000; }

    /* Variante para fondos oscuros */
    .white .logo-part1 { color: #FFFFFF; }
    .white .logo-part2 { color: #F4B000; }
  `],
  imports: [NgClass]
})
export class LogoTextComponent {
  @Input() variant: 'dark' | 'color' | '' = 'color';
  @Input() size = 60;

  get variantClass(): 'white' | 'color' {
    return this.variant === 'dark' ? 'white' : 'color';
  }
}
