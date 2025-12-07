import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn<T = any> {
  key: keyof T | string;
  label: string;
  align?: 'left' | 'center' | 'right';
  width?: string;
  class?: string;
  format?: (value: unknown, row: T) => string;
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss'],
})
export class TableComponent<T = any> {
  @Input() data: T[] = [];
  @Input() columns: TableColumn<T>[] = [];
  @Input() loading = false;
  @Input() showActions = true;
  @Input() emptyMessage = 'No hay registros para mostrar.';
  @Input() trackByField?: keyof T | string;

  @Output() edit = new EventEmitter<T>();
  @Output() delete = new EventEmitter<T>();

  trackByRow = (index: number, row: T) => {
    if (!row) {
      return index;
    }

    if (this.trackByField) {
      const trackValue = this.resolveValue(row, this.trackByField);
      if (trackValue !== undefined && trackValue !== null) {
        return trackValue;
      }
    }

    return (row as any)?.id ?? index;
  };

  getCellValue(column: TableColumn<T>, row: T): string {
    const rawValue = this.resolveValue(row, column.key);
    const value = column.format ? column.format(rawValue, row) : rawValue;
    return value === null || value === undefined || value === '' ? '—' : `${value}`;
  }

  onEdit(row: T): void {
    this.edit.emit(row);
  }

  onDelete(row: T): void {
    this.delete.emit(row);
  }

  private resolveValue(row: T, path: keyof T | string): unknown {
    if (!row) {
      return undefined;
    }

    const source = row as any;

    if (typeof path !== 'string') {
      return source[path as keyof T];
    }

    if (!path.includes('.')) {
      return source[path];
    }

    return path.split('.').reduce((acc, key) => acc?.[key], source);
  }
}
