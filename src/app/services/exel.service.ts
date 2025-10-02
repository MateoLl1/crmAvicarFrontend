import { Injectable } from '@angular/core';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
@Injectable({
  providedIn: 'root'
})
export class ExelService {

  constructor() { }

  processExcel(data: any, requiredFields: string[] = []): any {
  const workbook: XLSX.WorkBook = XLSX.read(data, { type: 'binary' });
  const sheetName: string = workbook.SheetNames[0];
  const worksheet: XLSX.WorkSheet = workbook.Sheets[sheetName];
  const jsonData: any[] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  if (jsonData.length > 1) {
    const headers: string[] = jsonData[0].map((header: any) => header?.toString().trim().toLowerCase() || '');

    if (headers.some(header => header === '')) {
      console.error('El archivo Excel tiene encabezados vacíos o mal formateados.');
      return;
    }

    const formattedData = jsonData.slice(1).map(row => {
      const rowObject: any = {};
      headers.forEach((header, index) => {
        rowObject[header] = row[index] ?? null;
      });
      return rowObject;
    });

    const cleanedData = formattedData.filter(row =>
      Object.values(row).some(val => val !== null && val !== '')
    );


    const validRows: any[] = [];
    const invalidRows: any[] = [];

    cleanedData.forEach(row => {
      const isValid = requiredFields.every(field =>
        row[field] !== null && row[field] !== undefined && row[field] !== ''
      );
      if (isValid) {
        validRows.push(row);
      } else {
        invalidRows.push(row);
      }
    });

    return {
      validRows,
      invalidRows
    };
  } else {
    console.error('El archivo Excel no tiene datos suficientes.');
  }
}



exportToExcel(data: any[], fileName: string): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);

    const workbook: XLSX.WorkBook = {
      Sheets: { 'Datos': worksheet },
      SheetNames: ['Datos']
    };

    const excelBuffer: any = XLSX.write(workbook, {
      bookType: 'xlsx',
      type: 'array'
    });

    this.saveAsExcelFile(excelBuffer, fileName);
  }

  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: EXCEL_TYPE });
    saveAs(data, `${fileName}_${new Date().getTime()}${EXCEL_EXTENSION}`);
  }


}
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';
