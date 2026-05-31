import { useState, useEffect, useRef } from "react";
import { Calculator, Play, Square, ChevronDown, Droplets, CheckCircle } from "lucide-react";
import { useApp } from "../context/AppContext";

export function Calculadora() {
  const { state, dispatch } = useApp();
  const [volumen, setVolumen] = useState(500);
  const [factor, setFactor] = useState(20);
  const [ritmo, setRitmo] = useState(30);
  const [medicamento, setMedicamento] = useState("Suero fisiológico 0.9%");
  const [progreso, setProgreso] = useState(0);
  const [corriendo, setCorriendo] = useState(false);
  const [mostrarIniciarEnCama, setMostrarIniciarEnCama] = useState(false);
  const [camaSeleccionada, setCamaSeleccionada] = useState("");
  const [iniciado, setIniciado] = useState(false);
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
        if (pct >= 100) { clearInterval(intervalRef.current!); setCorriendo(false); }
      }, 200);
    }
  }

  function iniciarEnCama() {
    if (!camaSeleccionada || !valido) return;
    dispatch({
      type: "INICIAR_INFUSION",
      camaId: camaSeleccionada,
      infusion: { medicamento, volumenTotalMl: volumen, factorGoteo: factor, ritmoGttMin: ritmo, avisoAnticipadoMin: 10 },
    });
    setIniciado(true);
    setTimeout(() => { setIniciado(false); setMostrarIniciarEnCama(false); }, 2000);
  }

  useEffect(() => {
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, []);

  const camaSeleccionadaObj = state.camas.find((c) => c.id === camaSeleccionada);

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
              Medicamento / suero
            </label>
            <input
              value={medicamento}
              onChange={(e) => setMedicamento(e.target.value)}
              placeholder="ej. Suero fisiológico 0.9%"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Volumen (ml)</label>
            <input type="number" value={volumen} min={1} onChange={(e) => setVolumen(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Factor de goteo (gtt/ml)</label>
            <input type="number" value={factor} min={1} onChange={(e) => setFactor(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400" />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">Ritmo (gtt/min)</label>
            <input type="number" value={ritmo} min={1} onChange={(e) => setRitmo(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-lg font-bold text-[#0F2A4A] focus:outline-none focus:ring-2 focus:ring-teal-400" />
          </div>
        </div>
      </div>

      {valido && (
        <div className="bg-white rounded-2xl shadow-sm p-5 mb-4">
          <h3 className="text-[#0F2A4A] font-bold text-base mb-4">Resultados</h3>
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-[#F7FAFC] rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 font-medium mb-1">Tiempo estimado</p>
              <p className="text-2xl font-bold text-[#1FA39A] font-mono">{formatearTiempo(tiempoMin)}</p>
            </div>
            <div className="bg-[#F7FAFC] rounded-xl p-4 text-center">
              <p className="text-xs text-gray-400 font-medium mb-1">Ritmo en ml/h</p>
              <p className="text-2xl font-bold text-[#2563EB]">{mlPorHora.toFixed(1)}</p>
              <p className="text-xs text-gray-400">ml/hora</p>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Progreso de infusión</span>
              <span>{progreso.toFixed(0)}%</span>
            </div>
            <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-200"
                style={{ width: `${progreso}%`, background: "linear-gradient(90deg, #1FA39A, #2563EB)" }} />
            </div>
          </div>

          <button onClick={toggleSimulacion}
            className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-white transition-all mb-3 ${
              corriendo ? "bg-red-500 hover:bg-red-600" : "bg-[#1FA39A] hover:bg-teal-700"
            }`}
          >
            {corriendo ? <><Square size={16} /> Detener simulación</> : <><Play size={16} /> Iniciar simulación visual</>}
          </button>

          {/* Iniciar en cama real */}
          {!mostrarIniciarEnCama ? (
            <button
              onClick={() => setMostrarIniciarEnCama(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold border-2 border-[#2563EB] text-[#2563EB] hover:bg-blue-50 transition-colors"
            >
              <Droplets size={16} /> Iniciar esta infusión en una cama…
            </button>
          ) : (
            <div className="border-2 border-[#2563EB] rounded-xl p-4 space-y-3">
              <p className="text-sm font-bold text-[#0F2A4A]">Seleccionar cama destino</p>
              <div className="relative">
                <select
                  value={camaSeleccionada}
                  onChange={(e) => setCamaSeleccionada(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white"
                >
                  <option value="">— Elegir cama —</option>
                  {state.camas.map((c) => (
                    <option key={c.id} value={c.id}>
                      Cama {c.id} — {c.paciente}
                      {c.infusion?.activa ? " (infusión activa)" : ""}
                    </option>
                  ))}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
              </div>
              {camaSeleccionadaObj?.infusion?.activa && (
                <p className="text-xs text-amber-600 font-medium">⚠ Esta cama ya tiene una infusión activa. Se reemplazará.</p>
              )}
              <div className="flex gap-2">
                <button onClick={() => setMostrarIniciarEnCama(false)}
                  className="flex-1 border border-gray-200 py-2 rounded-xl text-sm text-gray-500 hover:bg-gray-50">
                  Cancelar
                </button>
                <button
                  onClick={iniciarEnCama}
                  disabled={!camaSeleccionada}
                  className="flex-1 py-2 rounded-xl text-sm font-bold text-white bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 transition-colors flex items-center justify-center gap-1.5"
                >
                  {iniciado ? <><CheckCircle size={14} /> Iniciada</> : <><Droplets size={14} /> Confirmar</>}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <p className="text-center text-xs text-gray-400 mt-2">
        Fórmulas clínicas estándar. Verifique siempre según protocolo institucional.
      </p>
    </div>
  );
}
