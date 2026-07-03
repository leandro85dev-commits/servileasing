import JSZip from "jszip";
import { NextRequest, NextResponse } from "next/server";
import { parseExcelBuffer } from "@/lib/excel";
import { getProvider } from "@/lib/jurisdictions/registry";
import type { JurisdictionId } from "@/lib/jurisdictions/types";

export const maxDuration = 300;
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    const jurisdiction = (form.get("jurisdiction") as JurisdictionId) || "pba";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Falta el archivo Excel." }, { status: 400 });
    }

    if (!file.name.toLowerCase().endsWith(".xlsx")) {
      return NextResponse.json({ error: "Solo se aceptan archivos .xlsx." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const payload = parseExcelBuffer(buffer, file.name);
    const provider = getProvider(jurisdiction);

    const logs: string[] = [];
    const result = await provider.processActas(
      payload.cuit,
      payload.actas,
      (msg) => logs.push(msg),
      () => {},
    );

    const zip = new JSZip();
    for (const [name, pdf] of result.pdfBuffers) {
      zip.file(name, pdf);
    }

    const zipBuffer = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
    const ok = result.actas.filter((a) => a.ok).length;
    const fail = result.actas.length - ok;

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${payload.cuit}_actas.zip"`,
        "X-Servileasing-Cuit": payload.cuit,
        "X-Servileasing-Ok": String(ok),
        "X-Servileasing-Fail": String(fail),
        "X-Servileasing-Logs": encodeURIComponent(logs.join("\n")),
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
