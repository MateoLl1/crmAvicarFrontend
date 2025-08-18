import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { NavItem } from '../../interfaces/nav-item.interfaces';


@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatIconModule, MatListModule],
  encapsulation: ViewEncapsulation.None,
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.css'
})
export class SideBarComponent {

  @Input() items: NavItem[] = [];
  expandedItem: NavItem | null = null;

  toggle(item: NavItem) {
    this.expandedItem = this.expandedItem === item ? null : item;
  }


}
