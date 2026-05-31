import { Activity } from "lucide-react";

export function Header() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 h-14 flex items-center px-4 shadow-md"
      style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
    >
      <div className="flex items-center gap-2">
        <div className="bg-white/20 rounded-xl p-1.5">
          <Activity className="text-white" size={20} />
        </div>
        <div className="leading-tight">
          <span className="text-white font-bold text-lg tracking-tight">Med Assist</span>
          <p className="text-white/70 text-xs">Enfermería • Cuidado • Confianza</p>
        </div>
      </div>
      <div className="ml-auto">
        <span className="text-white/80 text-sm font-medium">Sala de Hospitalización</span>
      </div>
    </header>
  );
}
