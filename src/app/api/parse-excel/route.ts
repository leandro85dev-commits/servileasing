import { NextRequest, NextResponse } from "next/server";
import { parseExcelBuffer } from "@/lib/excel";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Falta el archivo." }, { status: 400 });
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const payload = parseExcelBuffer(buffer, file.name);
    return NextResponse.json({
      cuit: payload.cuit,
      fileName: payload.fileName,
      actas: payload.actas,
      count: payload.actas.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error al leer el Excel.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
