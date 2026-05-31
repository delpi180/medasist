import { Droplets, AlertCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Cama, Estado } from "../types";

interface Props {
  onSelectCama: (id: string) => void;
}

const estadoColor: Record<Estado, string> = {
  estable: "#16A34A",
  atencion: "#F59E0B",
  critico: "#DC2626",
};

const estadoLabel: Record<Estado, string> = {
  estable: "Estable",
  atencion: "Atención",
  critico: "Crítico",
};

function TarjetaCama({ cama, onClick }: { cama: Cama; onClick: () => void }) {
  const color = estadoColor[cama.estado];
  const tienePendiente = cama.medicamentos.some((m) => !m.administrado);

  return (
    <button
      onClick={onClick}
      className="bg-white rounded-2xl shadow-sm border-2 p-4 text-left w-full transition-all hover:shadow-md active:scale-95"
      style={{ borderColor: color }}
    >
      <div className="flex items-start justify-between mb-2">
        <div
          className="text-3xl font-bold"
          style={{ color }}
        >
          {cama.id}
        </div>
        <div className="flex gap-1 mt-1">
          {cama.infusionActiva && (
            <Droplets size={16} className="text-blue-400" />
          )}
          {tienePendiente && (
            <AlertCircle size={16} className="text-amber-500" />
          )}
        </div>
      </div>
      <p className="font-semibold text-[#0F2A4A] text-sm leading-tight">{cama.paciente}</p>
      <p className="text-gray-500 text-xs mt-0.5">{cama.diagnostico}</p>
      <div className="mt-3 flex items-center gap-1.5">
        <span
          className="inline-block w-2.5 h-2.5 rounded-full"
          style={{ background: color }}
        />
        <span className="text-xs font-medium" style={{ color }}>
          {estadoLabel[cama.estado]}
        </span>
      </div>
    </button>
  );
}

export function PanelCamas({ onSelectCama }: Props) {
  const { state } = useApp();

  return (
    <div className="px-4 py-3">
      <h2 className="text-[#0F2A4A] font-bold text-lg mb-4">Panel de Camas</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {state.camas.map((cama) => (
          <TarjetaCama
            key={cama.id}
            cama={cama}
            onClick={() => onSelectCama(cama.id)}
          />
        ))}
      </div>
    </div>
  );
}
