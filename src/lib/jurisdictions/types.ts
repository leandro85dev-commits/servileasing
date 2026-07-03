export type JurisdictionId = "pba" | "caba" | "santa-fe" | "cordoba" | "colegio-nea";

export type JurisdictionStatus = "active" | "coming_soon";

export interface JurisdictionMeta {
  id: JurisdictionId;
  name: string;
  shortName: string;
  portalUrl: string;
  status: JurisdictionStatus;
  consultBy: string[];
  description: string;
}

export interface ActaResult {
  acta: string;
  ok: boolean;
  documentType?: "Imprimir" | "Imprimir NI Original";
  fileName?: string;
  bytes?: number;
  error?: string;
}

export interface ProcessResult {
  cuit: string;
  jurisdictionId: JurisdictionId;
  actas: ActaResult[];
  logs: string[];
  pdfBuffers: Map<string, Buffer>;
}

export type LogCallback = (message: string) => void;
export type ProgressCallback = (current: number, total: number) => void;

export interface JurisdictionProvider {
  meta: JurisdictionMeta;
  processActas(
    cuit: string,
    actas: string[],
    onLog: LogCallback,
    onProgress: ProgressCallback,
  ): Promise<ProcessResult>;
}
