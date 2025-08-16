import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-logo-text',
  standalone: true,
  template: `
    <span class="logo" [ngClass]="variantClass" [style.fontSize.px]="size">
      <span class="logo-part1">Smart</span><span class="logo-part2">View</span>
    </span>
  `,
  styles: [`
    .logo {
      font-family: 'Arial', sans-serif;
      font-weight: bold;
      display: inline-block;
      line-height: 1;
      text-align: center;
    }

    /* Variante para fondos claros */
    .color .logo-part1 { color: #0A2D5E; } /* azul oscuro */
    .color .logo-part2 { color: #F4B000; } /* amarillo */

    /* Variante para fondos oscuros */
    .white .logo-part1 { color: #FFFFFF; } /* blanco */
    .white .logo-part2 { color: #F4B000; } /* amarillo */
  `],
  imports: [NgClass]
})
export class LogoTextComponent {
  /**
   * Si se pasa 'dark', usa el estilo blanco.
   * Cualquier otro valor (o vacío) usa el estilo color normal.
   */
  @Input() variant: 'dark' | 'color' | '' = 'color';
  @Input() size = 60;

  get variantClass(): 'white' | 'color' {
    return this.variant === 'dark' ? 'white' : 'color';
  }
}
