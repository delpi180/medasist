import { useState } from "react";
import { Plus, AlertCircle } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Cama, Estado } from "../types";
import { MiniIndicadorInfusion } from "../components/InfusionEnVivo";
import { AgregarCama } from "../components/AgregarCama";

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
        <div className="text-3xl font-bold" style={{ color }}>{cama.id}</div>
        <div className="flex flex-col items-end gap-1 mt-0.5">
          {cama.infusion?.activa && (
            <MiniIndicadorInfusion camaId={cama.id} infusion={cama.infusion} />
          )}
          {tienePendiente && (
            <AlertCircle size={14} className="text-amber-500" />
          )}
        </div>
      </div>
      <p className="font-semibold text-[#0F2A4A] text-sm leading-tight">{cama.paciente}</p>
      <p className="text-gray-500 text-xs mt-0.5">{cama.diagnostico}</p>
      {cama.alergias.length > 0 && (
        <p className="text-red-500 text-[10px] font-bold mt-1">⚠ {cama.alergias.join(", ")}</p>
      )}
      <div className="mt-3 flex items-center gap-1.5">
        <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: color }} />
        <span className="text-xs font-medium" style={{ color }}>{estadoLabel[cama.estado]}</span>
      </div>
    </button>
  );
}

export function PanelCamas({ onSelectCama }: Props) {
  const { state } = useApp();
  const [mostrarAgregar, setMostrarAgregar] = useState(false);

  return (
    <div className="px-4 py-3">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[#0F2A4A] font-bold text-lg">Panel de Camas</h2>
        <button
          onClick={() => setMostrarAgregar(true)}
          className="flex items-center gap-1.5 bg-[#1FA39A] text-white text-sm font-bold px-3 py-2 rounded-xl hover:bg-teal-700 transition-colors"
        >
          <Plus size={16} /> Agregar cama
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {state.camas.map((cama) => (
          <TarjetaCama key={cama.id} cama={cama} onClick={() => onSelectCama(cama.id)} />
        ))}
        {/* Tarjeta fantasma */}
        <button
          onClick={() => setMostrarAgregar(true)}
          className="border-2 border-dashed border-gray-200 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 text-gray-300 hover:border-teal-400 hover:text-teal-400 transition-colors min-h-[120px]"
        >
          <Plus size={24} />
          <span className="text-xs font-medium">Nueva cama</span>
        </button>
      </div>

      {mostrarAgregar && <AgregarCama onClose={() => setMostrarAgregar(false)} />}
    </div>
  );
}
