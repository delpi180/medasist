import { ClipboardList, Mic, Pen, Pill, Bell, AlertTriangle, RotateCcw } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { EntradaRegistro } from "../types";

function iconoEntrada(tipo: EntradaRegistro["tipo"]) {
  switch (tipo) {
    case "medicacion": return <Pill size={14} className="text-teal-500" />;
    case "voz": return <Mic size={14} className="text-purple-500" />;
    case "manual": return <Pen size={14} className="text-blue-500" />;
    case "alerta": return <Bell size={14} className="text-amber-500" />;
    case "override": return <AlertTriangle size={14} className="text-red-500" />;
    default: return <ClipboardList size={14} className="text-gray-400" />;
  }
}

export function RegistroActividad() {
  const { state, dispatch } = useApp();

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <ClipboardList size={22} className="text-[#1FA39A]" />
          <h2 className="text-[#0F2A4A] font-bold text-lg">Registro de Actividad</h2>
        </div>
        <button
          onClick={() => dispatch({ type: "RESET" })}
          className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors"
        >
          <RotateCcw size={13} /> Reiniciar demo
        </button>
      </div>

      {state.registro.length === 0 ? (
        <div className="text-center py-16">
          <ClipboardList size={40} className="text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 font-medium">Sin actividad registrada aún</p>
          <p className="text-gray-300 text-sm mt-1">Las acciones aparecerán aquí</p>
        </div>
      ) : (
        <div className="relative">
          <div className="absolute left-5 top-0 bottom-0 w-px bg-gray-100" />
          <div className="space-y-3">
            {state.registro.map((entrada) => (
              <div key={entrada.id} className="flex gap-3 items-start">
                <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center shrink-0 z-10">
                  {iconoEntrada(entrada.tipo)}
                </div>
                <div className="bg-white rounded-2xl shadow-sm p-3 flex-1 min-w-0">
                  <p className="text-sm text-[#0F2A4A] leading-snug">{entrada.descripcion}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {entrada.timestamp.toLocaleTimeString("es-PE", {
                      hour: "2-digit",
                      minute: "2-digit",
                      second: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
