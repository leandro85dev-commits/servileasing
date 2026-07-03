import { pbaProvider } from "./pba";
import type { JurisdictionId, JurisdictionProvider } from "./types";

const providers: Record<JurisdictionId, JurisdictionProvider | undefined> = {
  pba: pbaProvider,
  caba: undefined,
  "santa-fe": undefined,
  cordoba: undefined,
  "colegio-nea": undefined,
};

export function getProvider(id: JurisdictionId): JurisdictionProvider {
  const p = providers[id];
  if (!p) throw new Error(`La jurisdicción «${id}» aún no está integrada.`);
  return p;
}

export function listActiveProviders(): JurisdictionProvider[] {
  return Object.values(providers).filter(Boolean) as JurisdictionProvider[];
}
