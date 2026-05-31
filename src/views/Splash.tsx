import { Activity } from "lucide-react";

interface Props {
  onEntrar: () => void;
}

export function Splash({ onEntrar }: Props) {
  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center px-6 text-center"
      style={{ background: "linear-gradient(160deg, #0F2A4A 0%, #1FA39A 50%, #2563EB 100%)" }}
    >
      <div className="mb-8">
        <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-6 inline-block mb-6 shadow-2xl">
          <Activity size={56} className="text-white" />
        </div>
        <h1 className="text-white text-5xl font-bold tracking-tight">Med Assist</h1>
        <p className="text-white/70 text-lg mt-2 font-medium">Enfermería • Cuidado • Confianza</p>
      </div>

      <p className="text-white/60 text-sm max-w-xs mb-10 leading-relaxed">
        Asistente inteligente de enfermería. Administración segura de medicamentos, monitoreo de signos vitales y registro de actividad en tiempo real.
      </p>

      <button
        onClick={onEntrar}
        className="bg-white text-[#1FA39A] font-bold text-lg px-10 py-4 rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-transform"
      >
        Ingresar a la demo
      </button>

      <p className="text-white/30 text-xs mt-8">Solo para demostración — No es un dispositivo médico</p>
    </div>
  );
}
