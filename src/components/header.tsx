import Link from "next/link";

export function Header() {
  return (
    <header className="border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500 text-sm font-bold text-slate-950">
            SL
          </div>
          <div>
            <p className="text-lg font-semibold tracking-tight text-white">Servileasing</p>
            <p className="text-xs text-slate-400">Descarga de actas de infracción</p>
          </div>
        </Link>
        <nav className="hidden items-center gap-6 text-sm text-slate-400 sm:flex">
          <span className="text-teal-400">Panel</span>
          <span className="cursor-not-allowed opacity-50">Historial</span>
          <span className="cursor-not-allowed opacity-50">Configuración</span>
        </nav>
      </div>
    </header>
  );
}
