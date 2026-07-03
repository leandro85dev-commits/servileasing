import type { JurisdictionMeta } from "./types";

export const JURISDICTION_CATALOG: JurisdictionMeta[] = [
  {
    id: "pba",
    name: "Provincia de Buenos Aires",
    shortName: "PBA",
    portalUrl: "https://infraccionesba.gba.gob.ar/consulta-infraccion",
    status: "active",
    consultBy: ["CUIT", "DNI", "Dominio"],
    description: "Descarga directa de PDF por acta (Imprimir / NI Original).",
  },
  {
    id: "caba",
    name: "Ciudad Autónoma de Buenos Aires",
    shortName: "CABA",
    portalUrl: "https://buenosaires.gob.ar/licenciasdeconducir/consulta-de-infracciones",
    status: "coming_soon",
    consultBy: ["DNI", "Dominio"],
    description: "Integración en desarrollo.",
  },
  {
    id: "santa-fe",
    name: "Santa Fe",
    shortName: "SF",
    portalUrl: "https://www.santafe.gob.ar/juzgadovirtual",
    status: "coming_soon",
    consultBy: ["DNI", "Dominio"],
    description: "Juzgado Virtual — próximamente.",
  },
  {
    id: "cordoba",
    name: "Córdoba (Policía Caminera)",
    shortName: "CBA",
    portalUrl: "https://www.rentascordoba.gob.ar/emision/ver-y-pagar/caminera",
    status: "coming_soon",
    consultBy: ["CUIT", "DNI", "Patente"],
    description: "Rentas Córdoba — próximamente.",
  },
  {
    id: "colegio-nea",
    name: "Plataforma Colegio NEA",
    shortName: "NEA",
    portalUrl: "https://consultainfracciones.com.ar",
    status: "coming_soon",
    consultBy: ["CUIT", "DNI", "Dominio"],
    description: "Municipios del nordeste — próximamente.",
  },
];
