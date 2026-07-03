import { Header } from "@/components/header";
import { Dashboard } from "@/components/dashboard";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950">
      <Header />
      <main>
        <Dashboard />
      </main>
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-600">
        Servileasing · Automatización de actas de infracción
      </footer>
    </div>
  );
}
