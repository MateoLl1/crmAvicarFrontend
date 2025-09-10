import { Injectable } from '@angular/core';
import { Observable, catchError } from 'rxjs';
import * as XLSX from 'xlsx';
@Injectable({
  providedIn: 'root'
})
export class ExelService {

  constructor() { }

private removeDuplicates(array: any[], key: string): any[] {
    const seen = new Set();
    return array.filter(obj => {
      const value = obj[key];
      if (seen.has(value)) {
        return false;
      }
      seen.add(value);
      return true;
    });
  }

   processExcel(data: any):any {
    const workbook: XLSX.WorkBook = XLSX.read(data, { type: 'binary' });
    const sheetName: string = workbook.SheetNames[0];
    const worksheet: XLSX.WorkSheet = workbook.Sheets[sheetName];
  
    // Leer el Excel como una matriz bidimensional
    const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  
    if (jsonData.length > 1) {
      // Obtener los encabezados de la primera fila
      const headers: string[] = jsonData[0].map((header: any) => header?.toString().trim() || '');
  
      // Validar que los encabezados no estén vacíos
      if (headers.some(header => header === '')) {
        console.error('El archivo Excel tiene encabezados vacíos o mal formateados.');
        return;
      }
  
      const formattedData = jsonData.slice(1).map(row => {
        const rowObject: any = {};
  
        headers.forEach((header, index) => {
          rowObject[header.toLowerCase()] = row[index] || null; 
        });
  
        return rowObject;
      });
       const uniqueData = this.removeDuplicates(formattedData, 'name');
      const datos = { formattedData};
     return datos;

    } else {
      console.error('El archivo Excel no tiene datos suficientes.');
    }
  }
}
