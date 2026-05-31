import { X, AlertTriangle, Info } from "lucide-react";
import type { FichaFarmacologica as IFichaFarmacologica } from "../types";

interface Props {
  ficha: IFichaFarmacologica;
  alergiasPaciente: string[];
  onClose: () => void;
}

export function FichaFarmacologicaModal({ ficha, alergiasPaciente, onClose }: Props) {
  const contraindicado = ficha.grupoAlergeno && alergiasPaciente.includes(ficha.grupoAlergeno);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[88dvh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-2">
            <Info size={18} className="text-[#1FA39A]" />
            <h2 className="text-[#0F2A4A] font-bold text-lg">{ficha.nombre}</h2>
          </div>
          <button onClick={onClose} className="bg-gray-100 rounded-full p-2 hover:bg-gray-200 transition-colors">
            <X size={16} className="text-gray-500" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
          {/* Banner de contraindicación */}
          {contraindicado && (
            <div className="bg-red-50 border-2 border-red-400 rounded-2xl p-4 flex items-start gap-3">
              <AlertTriangle size={22} className="text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-red-700 font-bold text-sm">⚠️ CONTRAINDICADO para este paciente</p>
                <p className="text-red-600 text-xs mt-0.5">
                  El paciente es alérgico a <strong>{ficha.grupoAlergeno}</strong>. La administración está bloqueada por la doble barrera farmacológica.
                </p>
              </div>
            </div>
          )}

          {/* Dosis y vía */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-teal-50 rounded-xl p-3">
              <p className="text-xs text-teal-600 font-semibold uppercase tracking-wide mb-1">Dosis habitual</p>
              <p className="text-sm text-[#0F2A4A] font-medium leading-snug">{ficha.dosisHabitual}</p>
            </div>
            <div className="bg-blue-50 rounded-xl p-3">
              <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide mb-1">Vía</p>
              <p className="text-sm text-[#0F2A4A] font-medium">{ficha.via}</p>
            </div>
          </div>

          {/* Contraindicaciones */}
          <Section titulo="Contraindicaciones" color="#DC2626" bgColor="#FEF2F2">
            {ficha.contraindicaciones.map((c, i) => (
              <Item key={i} texto={c} color="#DC2626" />
            ))}
          </Section>

          {/* Precauciones */}
          <Section titulo="Precauciones" color="#F59E0B" bgColor="#FFFBEB">
            {ficha.precauciones.map((p, i) => (
              <Item key={i} texto={p} color="#F59E0B" />
            ))}
          </Section>

          {/* Efectos adversos */}
          <Section titulo="Efectos adversos" color="#6B7280" bgColor="#F9FAFB">
            {ficha.efectosAdversos.map((e, i) => (
              <Item key={i} texto={e} color="#6B7280" />
            ))}
          </Section>
        </div>

        {/* Disclaimer */}
        <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 rounded-b-3xl shrink-0">
          <p className="text-[10px] text-gray-400 text-center leading-relaxed">
            Información de referencia para la demo. No sustituye el criterio clínico ni la ficha técnica oficial.
          </p>
        </div>
      </div>
    </div>
  );
}

function Section({ titulo, color, bgColor, children }: {
  titulo: string; color: string; bgColor: string; children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl overflow-hidden border border-gray-100">
      <div className="px-3 py-2" style={{ background: bgColor }}>
        <p className="text-xs font-bold uppercase tracking-wide" style={{ color }}>{titulo}</p>
      </div>
      <div className="px-3 py-2 space-y-1">{children}</div>
    </div>
  );
}

function Item({ texto, color }: { texto: string; color: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: color }} />
      <p className="text-sm text-gray-700 leading-snug">{texto}</p>
    </div>
  );
}
