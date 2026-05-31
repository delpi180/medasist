import { Mic, FileText, TrendingUp, Building2, Sparkles, X } from "lucide-react";

interface Props {
  onClose: () => void;
}

const features = [
  {
    icon: <Mic size={24} className="text-purple-500" />,
    titulo: "Voz Inteligente",
    desc: "Dicta y la IA extrae y autocompleta signos vitales, síntomas y diagnósticos en la historia clínica.",
    color: "border-purple-200 bg-purple-50",
  },
  {
    icon: <FileText size={24} className="text-blue-500" />,
    titulo: "Resumen de Turno",
    desc: "Genera automáticamente el reporte de entrega de turno a partir del registro del día.",
    color: "border-blue-200 bg-blue-50",
  },
  {
    icon: <TrendingUp size={24} className="text-amber-500" />,
    titulo: "Alertas Predictivas",
    desc: "Predicción temprana de oclusión, infiltración y fugas en vías IV mediante IA.",
    color: "border-amber-200 bg-amber-50",
  },
  {
    icon: <Building2 size={24} className="text-teal-500" />,
    titulo: "Integración EHR",
    desc: "Conexión directa con el sistema de historia clínica electrónica del hospital (B2B institucional).",
    color: "border-teal-200 bg-teal-50",
  },
];

export function Proximamente({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 bg-white overflow-y-auto">
      <div
        className="h-40 flex items-center justify-between px-6 pt-6"
        style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
      >
        <div className="flex items-center gap-3">
          <Sparkles size={28} className="text-white" />
          <div>
            <h1 className="text-white font-bold text-xl">Próximamente</h1>
            <p className="text-white/70 text-sm">Funciones en desarrollo</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="bg-white/20 hover:bg-white/30 text-white rounded-full p-2 transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <div className="px-4 py-6 space-y-4">
        <p className="text-gray-500 text-sm text-center mb-6">
          Estamos construyendo el futuro de la enfermería asistida por IA.
          Sé de los primeros en acceder.
        </p>
        {features.map((f) => (
          <div
            key={f.titulo}
            className={`rounded-2xl border-2 ${f.color} p-5`}
          >
            <div className="flex items-start gap-4">
              <div className="bg-white rounded-xl p-2 shadow-sm">{f.icon}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-[#0F2A4A]">{f.titulo}</h3>
                  <span className="bg-gray-200 text-gray-500 text-[10px] font-bold rounded-full px-2 py-0.5 uppercase tracking-wide">
                    Próximamente
                  </span>
                </div>
                <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
                <button
                  disabled
                  className="mt-3 bg-gray-200 text-gray-400 text-xs font-bold px-4 py-2 rounded-xl cursor-not-allowed"
                >
                  Unirse a lista de espera
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
