import type {
  JurisdictionProvider,
  LogCallback,
  ProcessResult,
  ProgressCallback,
} from "./types";

const BASE_URL = "https://infraccionesba.gba.gob.ar";
const PAGE_URL = `${BASE_URL}/consulta-infraccion`;

const ACTA_PATTERN = /^\d{2}-\d{3}-\d{8}-\d$/;

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

function candidatosNroCausa(acta: string): string[] {
  const a = acta.trim();
  return [`${a}-00`, a];
}

async function obtenerSesion(): Promise<{ csrf: string; cookie: string }> {
  const res = await fetch(PAGE_URL, {
    headers: {
      "User-Agent": "Servileasing/1.0",
      Accept: "text/html",
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`No se pudo conectar al sitio PBA (HTTP ${res.status}).`);
  const html = await res.text();
  const match = html.match(/<meta\s+name="_csrf"\s+content="([^"]+)"/i);
  if (!match?.[1]) throw new Error("No se pudo leer el token CSRF del sitio PBA.");
  const setCookie = res.headers.getSetCookie?.() ?? [];
  const cookie =
    setCookie.map((c) => c.split(";")[0]).join("; ") ||
    res.headers.get("set-cookie")?.split(";")[0] ||
    "";
  return { csrf: match[1], cookie };
}

async function solicitarPdf(
  nroCausa: string,
  tipo: "cupon" | "ni-original",
  csrf: string,
  cookie: string,
): Promise<Buffer | null> {
  const path =
    tipo === "ni-original"
      ? `/rest/imprimir-ni-original?nroCausa=${encodeURIComponent(nroCausa)}`
      : `/rest/generar-cupon?nroCausa=${encodeURIComponent(nroCausa)}`;
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      "X-CSRF-Token": csrf,
      "X-Requested-With": "XMLHttpRequest",
      Accept: "application/pdf",
      Cookie: cookie,
      "User-Agent": "Servileasing/1.0",
    },
    cache: "no-store",
  });
  if (res.status !== 200) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 500 || buf.subarray(0, 4).toString() !== "%PDF") return null;
  return buf;
}

async function descargarActa(
  cuit: string,
  acta: string,
  csrf: string,
  cookie: string,
): Promise<{ ok: true; label: string; fileName: string; buffer: Buffer } | { ok: false; error: string }> {
  if (!ACTA_PATTERN.test(acta)) {
    return { ok: false, error: "Formato de acta inválido." };
  }
  for (const nroCausa of candidatosNroCausa(acta)) {
    for (const [tipo, label] of [
      ["cupon", "Imprimir"],
      ["ni-original", "Imprimir NI Original"],
    ] as const) {
      try {
        const body = await solicitarPdf(nroCausa, tipo, csrf, cookie);
        if (body) {
          return {
            ok: true,
            label,
            fileName: `${cuit}_${acta}.pdf`,
            buffer: body,
          };
        }
      } catch {
        /* siguiente intento */
      }
    }
  }
  return { ok: false, error: "No se pudo descargar el PDF." };
}

export const pbaProvider: JurisdictionProvider = {
  meta: {
    id: "pba",
    name: "Provincia de Buenos Aires",
    shortName: "PBA",
    portalUrl: "https://infraccionesba.gba.gob.ar/consulta-infraccion",
    status: "active",
    consultBy: ["CUIT", "DNI", "Dominio"],
    description: "Descarga directa de PDF por acta.",
  },

  async processActas(cuit, actas, onLog, onProgress) {
    const logs: string[] = [];
    const log = (msg: string) => {
      logs.push(msg);
      onLog(msg);
    };

    log(`CUIT: ${cuit} | Actas: ${actas.length}`);
    log("Conectando al sitio PBA…");
    const { csrf, cookie } = await obtenerSesion();
    log("Conectado. Descargando actas…");

    const pdfBuffers = new Map<string, Buffer>();
    const results = [];
    const total = actas.length;

    for (let i = 0; i < actas.length; i++) {
      const acta = actas[i];
      log(`(${i + 1}/${total}) ${acta} …`);
      onProgress(i + 1, total);

      const out = await descargarActa(cuit, acta, csrf, cookie);
      if (out.ok) {
        pdfBuffers.set(out.fileName, out.buffer);
        log(`  OK — ${out.label}: ${out.fileName} (${out.buffer.length.toLocaleString()} bytes)`);
        results.push({
          acta,
          ok: true,
          documentType: out.label as "Imprimir" | "Imprimir NI Original",
          fileName: out.fileName,
          bytes: out.buffer.length,
        });
      } else {
        log(`  Error — ${out.error}`);
        results.push({ acta, ok: false, error: out.error });
      }
      if (i < actas.length - 1) await sleep(800);
    }

    const okCount = results.filter((r) => r.ok).length;
    log(`Finalizado: ${okCount} descargadas, ${total - okCount} con error.`);

    return {
      cuit,
      jurisdictionId: "pba",
      actas: results,
      logs,
      pdfBuffers,
    };
  },
};
