import { useState, useEffect, useRef } from "react";
import { Calculator, Play, Square } from "lucide-react";

export function Calculadora() {
  const [volumen, setVolumen] = useState(500);
  const [factor, setFactor] = useState(20);
  const [ritmo, setRitmo] = useState(30);
  const [progreso, setProgreso] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const valido = volumen > 0 && factor > 0 && ritmo > 0;
  const tiempoMin = valido ? (volumen * factor) / ritmo : 0;
  const mlPorHora = valido ? (ritmo / factor) * 60 : 0;

  function formatearTiempo(minutos: number) {
    const h = Math.floor(minutos / 60);
    const m = Math.floor(minutos % 60);
    const s = Math.floor((minutos * 60) % 60);
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function toggleSimulacion() {
    if (corriendo) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setCorriendo(false);
      setProgreso(0);
    } else {
      setProgreso(0);
      setCorriendo(true);
      const duracionMs = tiempoMin * 60 * 1000;
      const inicio = Date.now();
      intervalRef.current = setInterval(() => {
        const elapsed = Date.now() - inicio;
        const pct = Math.min((elapsed / duracionMs) * 100, 100);
        setProgreso(pct);
        if (pct >= 100) {
          clearInterval(intervalRef.current!);
          setCorriendo(false);
        }
      }, 200);
    }
  }

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="px-4 py-3">
      <div className="flex items-center gap-2 mb-5">
        <Calculator size={22} className="text-[#1FA39A]" />
        <h2 className="text-[#0F2A4A] font-bold text-lg">Calculadora de Infusión</h2>
      </div>

      <div className="bg-white rounded-2xl shadow-sm p-5 mb-4">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
              Volumen (ml)
            </label>
            <input
              type="number"
              value={volumen}
              min={1}
              onChange={(e) => setVolumen(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
              Factor de goteo (gtt/ml)
            </label>
            <input
              type="number"
              value={factor}
              min={1}
              onChange={(e) => setFactor(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
              Ritmo (gtt/min)
            </label>
            <input
              type="number"
              value={ritmo}
              min={1}
              onChange={(e) => setRitmo(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
        </div>
      </div>

      {valido && (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-4">
          <h3 className="text-[#0F2A4A] font-bold text-base mb-4">Resultados</h3>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-[#F7FAFC] rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 font-medium mb-1">Tiempo restante</p>
              <p className="text-2xl font-bold text-[#1FA39A] font-mono">
                {formatearTiempo(tiempoMin)}
              </p>
            </div>
            <div className="bg-[#F7FAFC] rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 font-medium mb-1">Ritmo en ml/h</p>
              <p className="text-2xl font-bold text-[#2563EB]">
                {mlPorHora.toFixed(1)}
              </p>
              <p className="text-xs text-gray-400">ml/hora</p>
            </div>
          </div>

          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Progreso de infusión</span>
              <span>{progreso.toFixed(0)}%</span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-200"
                style={{
                  width: `${progreso}%`,
                  background: "linear-gradient(90deg, #1FA39A, #2563EB)",
                }}
              />
            </div>
          </div>

          <button
            onClick={toggleSimulacion}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white transition-all ${
              corriendo ? "bg-red-500 hover:bg-red-600" : "bg-[#1FA39A] hover:bg-teal-700"
            }`}
          >
            {corriendo ? (
              <><Square size={16} /> Detener simulación</>
            ) : (
              <><Play size={16} /> Iniciar simulación visual</>
            )}
          </button>
        </div>
      )}

      <p className="text-center text-xs text-gray-400 mt-2">
        Fórmulas clínicas estándar. Verifique siempre según protocolo institucional.
      </p>
    </div>
  );
}
