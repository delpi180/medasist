import { useState } from "react";
import { X, Plus, Trash2 } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Cama, Estado } from "../types";

interface Props {
  onClose: () => void;
}

const ALERGENOS_COMUNES = ["penicilina", "aine", "sulfonamida", "látex", "contraste yodado", "codeína"];

export function AgregarCama({ onClose }: Props) {
  const { state, dispatch } = useApp();
  const [numeroCama, setNumeroCama] = useState("");
  const [paciente, setPaciente] = useState("");
  const [edad, setEdad] = useState("");
  const [diagnostico, setDiagnostico] = useState("");
  const [alergias, setAlergias] = useState<string[]>([]);
  const [alergiaNueva, setAlergiaNueva] = useState("");
  const [estadoCama, setEstadoCama] = useState<Estado>("estable");
  const [fc, setFc] = useState("80");
  const [pas, setPas] = useState("120");
  const [pad, setPad] = useState("80");
  const [temp, setTemp] = useState("36.6");
  const [spo2, setSpo2] = useState("98");
  const [conInfusion, setConInfusion] = useState(false);
  const [medInfusion, setMedInfusion] = useState("Suero fisiológico 0.9%");
  const [volInfusion, setVolInfusion] = useState("500");
  const [factorInfusion, setFactorInfusion] = useState("20");
  const [ritmoInfusion, setRitmoInfusion] = useState("30");
  const [errores, setErrores] = useState<Record<string, string>>({});

  function agregarAlergia(a: string) {
    const trimmed = a.trim().toLowerCase();
    if (trimmed && !alergias.includes(trimmed)) {
      setAlergias([...alergias, trimmed]);
    }
    setAlergiaNueva("");
  }

  function validar(): boolean {
    const errs: Record<string, string> = {};
    if (!numeroCama.trim()) errs.numeroCama = "El número de cama es obligatorio";
    else if (state.camas.some((c) => c.id === numeroCama.trim()))
      errs.numeroCama = `La cama ${numeroCama} ya existe`;
    if (!paciente.trim()) errs.paciente = "El nombre del paciente es obligatorio";
    if (!edad || isNaN(Number(edad)) || Number(edad) < 0) errs.edad = "Edad inválida";
    if (!diagnostico.trim()) errs.diagnostico = "El diagnóstico es obligatorio";
    if (conInfusion) {
      if (!volInfusion || Number(volInfusion) <= 0) errs.volInfusion = "Volumen inválido";
      if (!ritmoInfusion || Number(ritmoInfusion) <= 0) errs.ritmoInfusion = "Ritmo inválido";
    }
    setErrores(errs);
    return Object.keys(errs).length === 0;
  }

  function guardar() {
    if (!validar()) return;
    const nuevaCama: Cama = {
      id: numeroCama.trim(),
      paciente: paciente.trim(),
      edad: Number(edad),
      diagnostico: diagnostico.trim(),
      alergias,
      estado: estadoCama,
      vitales: {
        fc: Number(fc) || 80,
        pas: Number(pas) || 120,
        pad: Number(pad) || 80,
        temp: Number(temp) || 36.6,
        spo2: Number(spo2) || 98,
      },
      medicamentos: [],
      historialVitales: [{ timestamp: Date.now(), fc: Number(fc) || 80, pas: Number(pas) || 120, pad: Number(pad) || 80, temp: Number(temp) || 36.6, spo2: Number(spo2) || 98 }],
      infusion: conInfusion ? {
        activa: true,
        pausada: false,
        medicamento: medInfusion || "Suero fisiológico 0.9%",
        volumenTotalMl: Number(volInfusion),
        factorGoteo: Number(factorInfusion) || 20,
        ritmoGttMin: Number(ritmoInfusion),
        inicio: Date.now(),
        tiempoAcumuladoMs: 0,
        avisoAnticipadoMin: 10,
        avisoAnticipadoEmitido: false,
      } : undefined,
    };
    dispatch({ type: "AGREGAR_CAMA", cama: nuevaCama });
    onClose();
  }

  const estadoOpciones: { val: Estado; label: string; color: string }[] = [
    { val: "estable", label: "Estable", color: "#16A34A" },
    { val: "atencion", label: "Atención", color: "#F59E0B" },
    { val: "critico", label: "Crítico", color: "#DC2626" },
  ];

  function Campo({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
      <div>
        <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">{label}</label>
        {children}
        {error && <p className="text-red-500 text-xs mt-0.5">{error}</p>}
      </div>
    );
  }

  const inputCls = (err?: string) =>
    `w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 ${
      err ? "border-red-400" : "border-gray-200"
    }`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92dvh] flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 rounded-t-3xl shrink-0"
          style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
        >
          <h2 className="text-white font-bold text-lg">Agregar cama</h2>
          <button onClick={onClose} className="bg-white/20 rounded-full p-2 text-white hover:bg-white/30">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Campo label="N.º de cama *" error={errores.numeroCama}>
              <input value={numeroCama} onChange={(e) => setNumeroCama(e.target.value)}
                placeholder="ej. 16" className={inputCls(errores.numeroCama)} />
            </Campo>
            <Campo label="Edad *" error={errores.edad}>
              <input type="number" value={edad} onChange={(e) => setEdad(e.target.value)}
                placeholder="años" min={0} className={inputCls(errores.edad)} />
            </Campo>
          </div>

          <Campo label="Nombre del paciente *" error={errores.paciente}>
            <input value={paciente} onChange={(e) => setPaciente(e.target.value)}
              placeholder="Nombre completo" className={inputCls(errores.paciente)} />
          </Campo>

          <Campo label="Diagnóstico *" error={errores.diagnostico}>
            <input value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)}
              placeholder="ej. Neumonía bacteriana" className={inputCls(errores.diagnostico)} />
          </Campo>

          {/* Estado */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">Estado inicial</label>
            <div className="flex gap-2">
              {estadoOpciones.map(({ val, label, color }) => (
                <button
                  key={val}
                  onClick={() => setEstadoCama(val)}
                  className={`flex-1 py-2 rounded-xl text-sm font-bold border-2 transition-all ${
                    estadoCama === val ? "text-white" : "bg-white"
                  }`}
                  style={{
                    borderColor: color,
                    background: estadoCama === val ? color : "white",
                    color: estadoCama === val ? "white" : color,
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Alergias */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">Alergias</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {ALERGENOS_COMUNES.map((a) => (
                <button
                  key={a}
                  onClick={() => alergias.includes(a) ? setAlergias(alergias.filter((x) => x !== a)) : agregarAlergia(a)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    alergias.includes(a)
                      ? "bg-red-500 text-white border-red-500"
                      : "bg-white text-gray-500 border-gray-200"
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={alergiaNueva}
                onChange={(e) => setAlergiaNueva(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && agregarAlergia(alergiaNueva)}
                placeholder="Otra alergia..."
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button onClick={() => agregarAlergia(alergiaNueva)}
                className="bg-[#1FA39A] text-white px-3 rounded-xl">
                <Plus size={16} />
              </button>
            </div>
            {alergias.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {alergias.map((a) => (
                  <span key={a} className="bg-red-100 text-red-700 border border-red-200 rounded-full px-2.5 py-1 text-xs font-bold flex items-center gap-1">
                    ⚠ {a}
                    <button onClick={() => setAlergias(alergias.filter((x) => x !== a))}><Trash2 size={11} /></button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Signos vitales */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-2">
              Signos vitales iniciales <span className="text-gray-300 font-normal">(opcional)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "FC (lpm)", val: fc, set: setFc },
                { label: "Temp (°C)", val: temp, set: setTemp },
                { label: "PAS (mmHg)", val: pas, set: setPas },
                { label: "PAD (mmHg)", val: pad, set: setPad },
                { label: "SpO₂ (%)", val: spo2, set: setSpo2 },
              ].map(({ label, val, set }) => (
                <div key={label}>
                  <p className="text-[10px] text-gray-400 mb-0.5">{label}</p>
                  <input type="number" value={val} onChange={(e) => set(e.target.value)}
                    className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-1 focus:ring-teal-400" />
                </div>
              ))}
            </div>
          </div>

          {/* Infusión inicial */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={conInfusion} onChange={(e) => setConInfusion(e.target.checked)}
                className="w-4 h-4 accent-teal-500" />
              <span className="text-sm font-semibold text-[#0F2A4A]">Iniciar con infusión IV activa</span>
            </label>
            {conInfusion && (
              <div className="mt-3 space-y-3 bg-blue-50 border border-blue-100 rounded-xl p-3">
                <Campo label="Medicamento / suero">
                  <input value={medInfusion} onChange={(e) => setMedInfusion(e.target.value)}
                    className={inputCls()} />
                </Campo>
                <div className="grid grid-cols-3 gap-2">
                  <Campo label="Volumen (ml)" error={errores.volInfusion}>
                    <input type="number" value={volInfusion} onChange={(e) => setVolInfusion(e.target.value)}
                      min={1} className={inputCls(errores.volInfusion)} />
                  </Campo>
                  <Campo label="Factor (gtt/ml)">
                    <input type="number" value={factorInfusion} onChange={(e) => setFactorInfusion(e.target.value)}
                      min={1} className={inputCls()} />
                  </Campo>
                  <Campo label="Ritmo (gtt/min)" error={errores.ritmoInfusion}>
                    <input type="number" value={ritmoInfusion} onChange={(e) => setRitmoInfusion(e.target.value)}
                      min={1} className={inputCls(errores.ritmoInfusion)} />
                  </Campo>
                </div>
                {Number(volInfusion) > 0 && Number(ritmoInfusion) > 0 && (
                  <p className="text-xs text-blue-600 font-medium">
                    Duración estimada: {((Number(volInfusion) * Number(factorInfusion)) / Number(ritmoInfusion)).toFixed(0)} min
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="px-5 py-4 border-t border-gray-100 flex gap-3 shrink-0">
          <button onClick={onClose}
            className="flex-1 border border-gray-200 py-3 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-50">
            Cancelar
          </button>
          <button onClick={guardar}
            className="flex-1 py-3 rounded-xl text-sm font-bold text-white transition-opacity hover:opacity-90"
            style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}>
            Guardar cama
          </button>
        </div>
      </div>
    </div>
  );
}
