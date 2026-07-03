import * as XLSX from "xlsx";

const ACTA_PATTERN = /^\d{2}-\d{3}-\d{8}-\d$/;
const SHEET_NAME = "Hoja1";

export interface ExcelPayload {
  cuit: string;
  fileName: string;
  actas: string[];
}

function normalizeActa(value: unknown): string | null {
  if (value == null) return null;
  const text = String(value).trim();
  if (!text || !ACTA_PATTERN.test(text)) return null;
  return text;
}

export function parseExcelBuffer(buffer: Buffer, fileName: string): ExcelPayload {
  const stem = fileName.replace(/\.xlsx?$/i, "");
  if (!/^\d{11}$/.test(stem)) {
    throw new Error(
      "El nombre del archivo debe ser un CUIT de 11 dígitos (ej. 30500003193.xlsx).",
    );
  }

  const workbook = XLSX.read(buffer, { type: "buffer" });
  const sheet = workbook.Sheets[SHEET_NAME] ?? workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) {
    throw new Error("No se encontró la hoja Hoja1 en el Excel.");
  }

  const rows = XLSX.utils.sheet_to_json<(string | number | null)[]>(sheet, {
    header: 1,
    defval: null,
  });

  const actas: string[] = [];
  const seen = new Set<string>();
  for (const row of rows) {
    const raw = Array.isArray(row) ? row[0] : null;
    const acta = normalizeActa(raw);
    if (acta && !seen.has(acta)) {
      seen.add(acta);
      actas.push(acta);
    }
  }

  if (actas.length === 0) {
    throw new Error("No se encontraron actas válidas en la columna A.");
  }

  return { cuit: stem, fileName, actas };
}
