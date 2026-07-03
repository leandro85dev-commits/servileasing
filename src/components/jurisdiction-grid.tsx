import type { JurisdictionMeta } from "@/lib/jurisdictions/types";

interface Props {
  jurisdictions: JurisdictionMeta[];
  selected: string;
  onSelect: (id: string) => void;
  disabled?: boolean;
}

export function JurisdictionGrid({ jurisdictions, selected, onSelect, disabled }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {jurisdictions.map((j) => {
        const active = j.status === "active";
        const isSelected = selected === j.id;
        return (
          <button
            key={j.id}
            type="button"
            disabled={disabled || !active}
            onClick={() => active && onSelect(j.id)}
            className={`rounded-xl border p-4 text-left transition ${
              isSelected
                ? "border-teal-500/60 bg-teal-500/10 ring-1 ring-teal-500/40"
                : active
                  ? "border-slate-700 bg-slate-900/60 hover:border-slate-600"
                  : "cursor-not-allowed border-slate-800 bg-slate-900/30 opacity-60"
            }`}
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-medium text-white">{j.shortName}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                  active
                    ? "bg-teal-500/20 text-teal-300"
                    : "bg-slate-700/50 text-slate-400"
                }`}
              >
                {active ? "Activo" : "Próximamente"}
              </span>
            </div>
            <p className="text-sm text-slate-300">{j.name}</p>
            <p className="mt-1 text-xs text-slate-500">{j.consultBy.join(" · ")}</p>
          </button>
        );
      })}
    </div>
  );
}
