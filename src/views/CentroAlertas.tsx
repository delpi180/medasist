import { Bell, CheckCircle, AlertTriangle, Clock, Droplets } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Alerta } from "../types";

function iconoAlerta(tipo: Alerta["tipo"]) {
  if (tipo === "medicacion_pendiente") return <Clock size={18} className="text-amber-500" />;
  if (tipo === "fin_infusion") return <Droplets size={18} className="text-red-500" />;
  if (tipo === "infusion_anticipada") return <Droplets size={18} className="text-amber-500" />;
  return <AlertTriangle size={18} className="text-red-500" />;
}

const colorBorde: Record<Alerta["severidad"], string> = {
  alta: "border-l-red-500",
  media: "border-l-amber-400",
  baja: "border-l-blue-400",
};

export function CentroAlertas() {
  const { state, dispatch } = useApp();
  const activas = state.alertas.filter((a) => !a.reconocida);
  const reconocidas = state.alertas.filter((a) => a.reconocida);

  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-2 mb-5">
        <Bell size={22} className="text-[#1FA39A]" />
        <h2 className="text-[#0F2A4A] font-bold text-lg">Centro de Alertas</h2>
        {activas.length > 0 && (
          <span className="bg-red-500 text-white text-xs font-bold rounded-full px-2 py-0.5">
            {activas.length}
          </span>
        )}
      </div>

      {activas.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🎉</div>
          <p className="text-gray-400 font-medium">Sin alertas activas</p>
          <p className="text-gray-300 text-sm mt-1">Todo en orden</p>
        </div>
      ) : (
        <div className="space-y-3 mb-6">
          <h3 className="text-red-600 font-bold text-sm uppercase tracking-wide">
            Alertas Activas ({activas.length})
          </h3>
          {activas.map((alerta) => (
            <div
              key={alerta.id}
              className={`bg-white rounded-2xl shadow-sm border-l-4 ${colorBorde[alerta.severidad]} p-4 flex items-start justify-between gap-3`}
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{iconoAlerta(alerta.tipo)}</div>
                <div>
                  <p className="text-sm font-semibold text-[#0F2A4A] leading-snug">{alerta.mensaje}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Cama {alerta.camaId} · {alerta.timestamp.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
              <button
                onClick={() => dispatch({ type: "RECONOCER_ALERTA", alertaId: alerta.id })}
                className="shrink-0 bg-[#1FA39A] text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-teal-700 transition-colors"
              >
                Reconocer
              </button>
            </div>
          ))}
        </div>
      )}

      {reconocidas.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-gray-400 font-bold text-sm uppercase tracking-wide">
            Reconocidas ({reconocidas.length})
          </h3>
          {reconocidas.map((alerta) => (
            <div
              key={alerta.id}
              className="bg-gray-50 rounded-2xl p-4 flex items-start gap-3 opacity-60"
            >
              <CheckCircle size={16} className="text-green-500 shrink-0 mt-0.5" />
              <p className="text-xs text-gray-500">{alerta.mensaje}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
