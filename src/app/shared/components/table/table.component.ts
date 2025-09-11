import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, MatTableModule, MatPaginatorModule, FormsModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css',
})
export class TableComponent implements OnInit {
  @Input() id = '';
  @Input() pagination: boolean = false;
  @Input() lastpage: number = 0;
  @Input() data: any[] = [];

  @Output() buscarchange = new EventEmitter<any>();
  @Output() Siguiente = new EventEmitter<any>();
  @Output() Anterior = new EventEmitter<any>();
  @Output() All = new EventEmitter<any>();
  @Output() rowClicked = new EventEmitter<any>();
  @Output() filtersselected = new EventEmitter<any>();

  @Input() filters: {
    field: string;
    label: string;
    value: string;
    options: any[];
  }[] = [];
  searchTerm = '';
  page: number = 1;
  selectedRow: number | null = null;

  sortColumn: string = '';
  sortDirection: 'asc' | 'desc' = 'asc';

  hiddenColumns: Set<string> = new Set();

  ngOnInit() {
    const saved = localStorage.getItem(`hiddenColumns_${this.id}`);
    if (saved) {
      this.hiddenColumns = new Set(JSON.parse(saved));
    }
  }

  get columns(): string[] {
    return this.data.length > 0 ? Object.keys(this.data[0]) : [];
  }

  isVisible(column: string): boolean {
    return !this.hiddenColumns.has(column);
  }

  toggleColumn(column: string) {
    if (this.hiddenColumns.has(column)) {
      this.hiddenColumns.delete(column);
    } else {
      this.hiddenColumns.add(column);
    }
    localStorage.setItem(
      `hiddenColumns_${this.id}`,
      JSON.stringify([...this.hiddenColumns])
    );
  }

  buscar() {
    this.buscarchange.emit(this.searchTerm);
  }

  anterior() {
    this.page = this.page - 1;
    this.Anterior.emit(this.page);
  }

  siguiente() {
    this.page = this.page + 1;
    this.Siguiente.emit(this.page);
  }

  toggleAll() {
    this.All.emit();
  }

  clickrow(item: any, index: number) {
    if (this.selectedRow === index) {
      this.selectedRow = null;
      this.rowClicked.emit(null);
    } else {
      this.selectedRow = index;
      this.rowClicked.emit(item);
    }
  }

  sortData(column: string) {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }

    this.data.sort((a: any, b: any) => {
      const valueA = a[column] ?? '';
      const valueB = b[column] ?? '';

      if (typeof valueA === 'number' && typeof valueB === 'number') {
        return this.sortDirection === 'asc' ? valueA - valueB : valueB - valueA;
      } else {
        return this.sortDirection === 'asc'
          ? valueA.toString().localeCompare(valueB.toString())
          : valueB.toString().localeCompare(valueA.toString());
      }
    });
  }

  applyFilters() {
    const filtersToSend: any = {};

    this.filters.forEach((f: any) => {
      if (f.value && f.value !== '') {
        filtersToSend[f.field] = f.value;
      }
    });
    this.filtersselected.emit(filtersToSend)
  }
}
