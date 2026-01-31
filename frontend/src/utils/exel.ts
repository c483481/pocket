import ExcelJS, { Column } from "exceljs";
import { saveAs } from "file-saver";

export const downloadExcel = async (data: unknown[], column: Partial<Column>[], fileName: string = "data.xlsx") => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Data");

    worksheet.columns = column;

    data.forEach((item) => {
        worksheet.addRow(item);
    });

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

    saveAs(blob, fileName);
};

export const downloadExcelPerSheet = async (
    data: { sheetName: string; data: unknown[] }[],
    column: Partial<Column>[],
    fileName: string = "data.xlsx"
) => {
    const workbook = new ExcelJS.Workbook();

    data.forEach((sheet) => {
        const worksheet = workbook.addWorksheet(sheet.sheetName);

        worksheet.columns = column;

        sheet.data.forEach((item) => {
            worksheet.addRow(item);
        });
    });

    const buffer = await workbook.xlsx.writeBuffer();

    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });

    saveAs(blob, fileName);
};
