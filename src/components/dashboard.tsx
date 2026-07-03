"use client";

import { useCallback, useRef, useState } from "react";
import { JurisdictionGrid } from "@/components/jurisdiction-grid";
import { JURISDICTION_CATALOG } from "@/lib/jurisdictions/catalog";

type Phase = "idle" | "ready" | "processing" | "done" | "error";

interface Preview {
  cuit: string;
  fileName: string;
  actas: string[];
}

export function Dashboard() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [jurisdiction, setJurisdiction] = useState("pba");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [logs, setLogs] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ ok: number; fail: number; cuit: string } | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const reset = () => {
    setPhase("idle");
    setPreview(null);
    setLogs([]);
    setProgress(0);
    setError(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const parseFile = useCallback(async (file: File) => {
    setError(null);
    setLogs([]);
    setResult(null);
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/parse-excel", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Error al leer el Excel.");
    setPreview(data);
    setPhase("ready");
  }, []);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      await parseFile(file);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
      setPhase("error");
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) void onFile(file);
  };

  const startDownload = async () => {
    if (!preview || !inputRef.current?.files?.[0]) return;
    setPhase("processing");
    setProgress(5);
    setLogs(["Iniciando descarga…"]);
    setError(null);

    const tick = window.setInterval(() => {
      setProgress((p) => Math.min(p + 2, 90));
    }, 800);

    try {
      const form = new FormData();
      form.append("file", inputRef.current.files[0]);
      form.append("jurisdiction", jurisdiction);

      const res = await fetch("/api/process", { method: "POST", body: form });
      clearInterval(tick);

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Error HTTP ${res.status}`);
      }

      const rawLogs = res.headers.get("X-Servileasing-Logs");
      if (rawLogs) {
        setLogs(decodeURIComponent(rawLogs).split("\n").filter(Boolean));
      }

      const ok = Number(res.headers.get("X-Servileasing-Ok") || 0);
      const fail = Number(res.headers.get("X-Servileasing-Fail") || 0);
      const cuit = res.headers.get("X-Servileasing-Cuit") || preview.cuit;

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${cuit}_actas.zip`;
      a.click();
      URL.revokeObjectURL(url);

      setProgress(100);
      setResult({ ok, fail, cuit });
      setPhase("done");
    } catch (e) {
      clearInterval(tick);
      setError(e instanceof Error ? e.message : "Error en la descarga.");
      setPhase("error");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-white sm:text-3xl">
          Descarga masiva de actas
        </h1>
        <p className="mt-2 max-w-2xl text-slate-400">
          Subí un Excel con el CUIT como nombre de archivo y las actas en la columna A.
          Servileasing descarga los PDF y te entrega un ZIP listo para archivar.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-3 space-y-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">
              1 · Archivo Excel
            </h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={onDrop}
              onClick={() => phase !== "processing" && inputRef.current?.click()}
              className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition ${
                dragOver
                  ? "border-teal-500 bg-teal-500/5"
                  : "border-slate-700 hover:border-slate-600 hover:bg-slate-800/30"
              } ${phase === "processing" ? "pointer-events-none opacity-50" : ""}`}
            >
              <input
                ref={inputRef}
                type="file"
                accept=".xlsx"
                className="hidden"
                onChange={(e) => void onFile(e.target.files?.[0])}
              />
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-800 text-sm font-semibold text-teal-400">
                XLS
              </div>
              <p className="mt-3 font-medium text-white">
                Arrastrá el Excel o hacé clic para elegir
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Nombre: <code className="text-teal-400">30500003193.xlsx</code> · Hoja1, columna A
              </p>
            </div>

            {preview && (
              <div className="mt-4 rounded-lg bg-slate-950/60 p-4 ring-1 ring-slate-800">
                <div className="flex flex-wrap gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">CUIT</span>
                    <p className="font-mono font-semibold text-teal-300">{preview.cuit}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Actas</span>
                    <p className="font-semibold text-white">{preview.actas.length}</p>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-slate-500">Archivo</span>
                    <p className="truncate text-slate-300">{preview.fileName}</p>
                  </div>
                </div>
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">
              2 · Jurisdicción
            </h2>
            <JurisdictionGrid
              jurisdictions={JURISDICTION_CATALOG}
              selected={jurisdiction}
              onSelect={setJurisdiction}
              disabled={phase === "processing"}
            />
          </section>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={phase !== "ready" && phase !== "done" && phase !== "error"}
              onClick={startDownload}
              className="rounded-xl bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {phase === "processing" ? "Descargando…" : "Iniciar descarga"}
            </button>
            {(preview || phase === "done" || phase === "error") && (
              <button
                type="button"
                onClick={reset}
                disabled={phase === "processing"}
                className="rounded-xl border border-slate-700 px-6 py-3 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-40"
              >
                Nuevo archivo
              </button>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <section className="sticky top-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <h2 className="mb-4 text-sm font-medium uppercase tracking-wider text-slate-400">
              Progreso
            </h2>

            {(phase === "processing" || phase === "done") && (
              <div className="mb-4">
                <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-500 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">{progress}%</p>
              </div>
            )}

            {result && phase === "done" && (
              <div className="mb-4 rounded-lg border border-teal-500/30 bg-teal-500/10 p-4">
                <p className="font-medium text-teal-200">Descarga completa</p>
                <p className="mt-1 text-sm text-slate-300">
                  {result.ok} PDFs descargados
                  {result.fail > 0 && ` · ${result.fail} con error`}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  El ZIP se guardó en tu carpeta de descargas.
                </p>
              </div>
            )}

            {error && (
              <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                {error}
              </div>
            )}

            <div className="max-h-80 overflow-y-auto rounded-lg bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-400">
              {logs.length === 0 ? (
                <span className="text-slate-600">El registro aparecerá acá al procesar…</span>
              ) : (
                logs.map((line, i) => (
                  <div key={i} className="border-b border-slate-900/80 py-1 last:border-0">
                    {line}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
