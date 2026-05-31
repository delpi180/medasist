import { useState, useRef, useEffect } from "react";
import {
  ArrowLeft, Heart, Thermometer, Wind, Activity,
  Mic, Keyboard, CheckCircle, AlertTriangle, Pill, Info
} from "lucide-react";
import { useApp } from "../context/AppContext";
import type { SignosVitales } from "../types";
import { InfusionEnVivo } from "../components/InfusionEnVivo";
import { FichaFarmacologicaModal } from "../components/FichaFarmacologica";
import { HistorialVitales } from "../components/HistorialVitales";
import { buscarFicha } from "../data/farmacos";

declare global {
  interface Window {
    SpeechRecognition: typeof SpeechRecognitionEvent extends never ? never : new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface Props {
  camaId: string;
  onBack: () => void;
}

function valorFuera(tipo: keyof SignosVitales, valor: number): "normal" | "atencion" | "critico" {
  const rangos: Record<keyof SignosVitales, [number, number, number, number]> = {
    fc:   [40, 60, 100, 130],
    pas:  [70, 90, 139, 180],
    pad:  [40, 60, 89, 110],
    temp: [35, 36, 37.5, 38.5],
    spo2: [85, 94, 100, 100],
  };
  const [minC, minN, maxN, maxC] = rangos[tipo];
  if (valor < minC || valor > maxC) return "critico";
  if (valor < minN || valor > maxN) return "atencion";
  return "normal";
}

const colorVital = { normal: "#16A34A", atencion: "#F59E0B", critico: "#DC2626" };

export function FichaPaciente({ camaId, onBack }: Props) {
  const { state, dispatch } = useApp();
  const cama = state.camas.find((c) => c.id === camaId)!;

  const [modalAlergia, setModalAlergia] = useState<{ medId: string; alergeno: string } | null>(null);
  const [fichaFarma, setFichaFarma] = useState<string | null>(null); // nombre del medicamento
  const [vistaVitales, setVistaVitales] = useState<"actual" | "historial">("actual");
  const [confirmacion, setConfirmacion] = useState<string | null>(null);
  const [nota, setNota] = useState("");
  const [modoVoz, setModoVoz] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [soportaVoz, setSoportaVoz] = useState(true);
  const [permisoDenegado, setPermisoDenegado] = useState(false);
  const [simulandoTyping, setSimulandoTyping] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SR = window.webkitSpeechRecognition ?? (window as unknown as { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition;
    if (!SR) setSoportaVoz(false);
  }, []);

  function iniciarEscucha() {
    const SR = window.webkitSpeechRecognition ?? (window as unknown as { SpeechRecognition?: new () => SpeechRecognition }).SpeechRecognition;
    if (!SR) { setSoportaVoz(false); return; }
    const rec: SpeechRecognition = new SR();
    rec.lang = "es-PE";
    rec.continuous = true;
    rec.interimResults = true;

    rec.onresult = (e: SpeechRecognitionEvent) => {
      let texto = "";
      for (let i = 0; i < e.results.length; i++) {
        texto += e.results[i][0].transcript;
      }
      setNota(texto);
    };
    rec.onerror = (e: { error: string }) => {
      if (e.error === "not-allowed") setPermisoDenegado(true);
      setEscuchando(false);
    };
    rec.onend = () => setEscuchando(false);

    recognitionRef.current = rec;
    rec.start();
    setEscuchando(true);
    setPermisoDenegado(false);
  }

  function detenerEscucha() {
    recognitionRef.current?.stop();
    setEscuchando(false);
  }

  function simularDictado() {
    const texto = "Paciente consciente, orientado, con mejoría de disnea. Frecuencia respiratoria 18 por minuto. Saturación estable. Refiere dolor 3 de 10 en escala EVA.";
    setNota("");
    setSimulandoTyping(true);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setNota(texto.slice(0, i));
      if (i >= texto.length) {
        clearInterval(interval);
        setSimulandoTyping(false);
      }
    }, 35);
  }

  function guardarNota() {
    if (!nota.trim()) return;
    dispatch({ type: "AGREGAR_NOTA", camaId: cama.id, nota: nota.trim(), porVoz: modoVoz && !simulandoTyping });
    setNota("");
    setConfirmacion("nota");
    setTimeout(() => setConfirmacion(null), 2000);
  }

  function intentarAdministrar(medId: string) {
    const med = cama.medicamentos.find((m) => m.id === medId)!;
    if (med.grupoAlergeno && cama.alergias.includes(med.grupoAlergeno)) {
      setModalAlergia({ medId, alergeno: med.grupoAlergeno });
      dispatch({
        type: "AGREGAR_ALERTA_ALERGIA",
        camaId: cama.id,
        mensaje: `Intento de administrar ${med.nombre} a paciente alérgico a ${med.grupoAlergeno} — Cama ${cama.id}`,
      });
    } else {
      dispatch({ type: "ADMINISTRAR_MED", camaId: cama.id, medId });
      setConfirmacion(medId);
      setTimeout(() => setConfirmacion(null), 2500);
    }
  }

  const estadoColor = { estable: "#16A34A", atencion: "#F59E0B", critico: "#DC2626" };

  return (
    <div className="pb-6">
      {/* Header ficha */}
      <div className="px-4 py-3 bg-white shadow-sm mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-[#1FA39A] font-medium mb-3">
          <ArrowLeft size={18} /> Volver
        </button>
        <div className="flex items-start justify-between">
          <div>
            <span
              className="text-4xl font-bold"
              style={{ color: estadoColor[cama.estado] }}
            >
              Cama {cama.id}
            </span>
            <h1 className="text-xl font-bold text-[#0F2A4A] mt-1">{cama.paciente}</h1>
            <p className="text-gray-500 text-sm">{cama.edad} años • {cama.diagnostico}</p>
          </div>
        </div>
        {cama.alergias.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {cama.alergias.map((a) => (
              <span
                key={a}
                className="bg-red-100 text-red-700 border border-red-300 rounded-full px-3 py-0.5 text-xs font-bold uppercase"
              >
                ⚠ Alérgico: {a}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Signos vitales */}
      <section className="px-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-[#0F2A4A] font-bold text-base">Signos Vitales</h3>
          <div className="flex gap-1">
            {(["actual", "historial"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setVistaVitales(v)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors capitalize ${
                  vistaVitales === v ? "bg-[#1FA39A] text-white" : "bg-gray-100 text-gray-500"
                }`}
              >
                {v === "actual" ? "Actual" : "Tendencia"}
              </button>
            ))}
          </div>
        </div>
        {vistaVitales === "actual" ? (
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { key: "fc" as const, label: "Frec. Cardíaca", unidad: "lpm", icon: <Heart size={16} /> },
                { key: "pas" as const, label: "Presión Art.", unidad: `${cama.vitales.pas}/${cama.vitales.pad}`, icon: <Activity size={16} /> },
                { key: "temp" as const, label: "Temperatura", unidad: "°C", icon: <Thermometer size={16} /> },
                { key: "spo2" as const, label: "SpO₂", unidad: "%", icon: <Wind size={16} /> },
              ] as const
            ).map(({ key, label, icon }) => {
              const estado = valorFuera(key, cama.vitales[key]);
              const color = colorVital[estado];
              const valor = key === "pas"
                ? `${cama.vitales.pas}/${cama.vitales.pad}`
                : cama.vitales[key];
              return (
                <div key={key} className="bg-white rounded-2xl p-3 shadow-sm border-l-4" style={{ borderColor: color }}>
                  <div className="flex items-center gap-1 mb-1" style={{ color }}>
                    {icon}
                    <span className="text-xs font-medium">{label}</span>
                  </div>
                  <div className="text-2xl font-bold" style={{ color }}>
                    {valor}
                    {key !== "pas" && <span className="text-sm font-normal ml-1">{key === "fc" ? "lpm" : key === "temp" ? "°C" : "%"}</span>}
                  </div>
                  {key === "pas" && <span className="text-xs text-gray-400">mmHg</span>}
                </div>
              );
            })}
          </div>
        ) : (
          <HistorialVitales camaId={cama.id} />
        )}
      </section>

      {/* Infusión en vivo */}
      {cama.infusion?.activa && (
        <section className="px-4">
          <h3 className="text-[#0F2A4A] font-bold text-base mb-2">Infusión IV</h3>
          <InfusionEnVivo camaId={cama.id} infusion={cama.infusion} />
        </section>
      )}

      {/* Medicación */}
      <section className="px-4 mb-4">
        <h3 className="text-[#0F2A4A] font-bold text-base mb-2">Medicación Programada</h3>
        <div className="space-y-2">
          {cama.medicamentos.map((med) => (
            <div
              key={med.id}
              className={`bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between ${
                med.administrado ? "opacity-60" : ""
              }`}
            >
              <div className="flex items-start gap-3 flex-1 min-w-0">
                <Pill size={18} className={med.administrado ? "text-gray-400" : "text-[#1FA39A]"} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="font-semibold text-sm text-[#0F2A4A]">{med.nombre}</p>
                    {buscarFicha(med.nombre) && (
                      <button
                        onClick={() => setFichaFarma(med.nombre)}
                        className="text-blue-400 hover:text-blue-600 transition-colors"
                        title="Ver ficha farmacológica"
                      >
                        <Info size={14} />
                      </button>
                    )}
                  </div>
                  <p className="text-gray-500 text-xs">{med.dosis} · {med.hora}</p>
                  {med.grupoAlergeno && cama.alergias.includes(med.grupoAlergeno) && (
                    <span className="text-red-600 text-xs font-bold flex items-center gap-0.5 mt-0.5">
                      <AlertTriangle size={12} /> Riesgo alérgico
                    </span>
                  )}
                </div>
              </div>
              {med.administrado ? (
                <CheckCircle size={22} className="text-green-500 shrink-0" />
              ) : confirmacion === med.id ? (
                <span className="text-green-600 text-sm font-bold">✓ Listo</span>
              ) : (
                <button
                  onClick={() => intentarAdministrar(med.id)}
                  className="bg-[#1FA39A] text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-teal-700 transition-colors shrink-0"
                >
                  Administrar
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Nota de evolución */}
      <section className="px-4 mb-4">
        <h3 className="text-[#0F2A4A] font-bold text-base mb-2">Nota de Evolución</h3>
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setModoVoz(false)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                !modoVoz ? "bg-[#1FA39A] text-white" : "bg-gray-100 text-gray-500"
              }`}
            >
              <Keyboard size={14} /> Manual
            </button>
            <button
              onClick={() => setModoVoz(true)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-colors ${
                modoVoz ? "bg-[#1FA39A] text-white" : "bg-gray-100 text-gray-500"
              }`}
            >
              <Mic size={14} /> Voz
            </button>
          </div>

          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Escriba la nota de evolución aquí..."
            rows={3}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
          />

          {modoVoz && (
            <div className="mt-2">
              {!soportaVoz ? (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-700">
                  Tu navegador no soporta dictado por voz. Usa el modo manual o{" "}
                  <button
                    onClick={simularDictado}
                    disabled={simulandoTyping}
                    className="underline font-bold"
                  >
                    Simular dictado
                  </button>
                </div>
              ) : permisoDenegado ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-xs text-red-600">
                  Permiso de micrófono denegado. Verifica la configuración de tu navegador o{" "}
                  <button onClick={simularDictado} disabled={simulandoTyping} className="underline font-bold">
                    simula el dictado
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={escuchando ? detenerEscucha : iniciarEscucha}
                    className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                      escuchando
                        ? "bg-red-500 text-white"
                        : "bg-[#1FA39A] text-white"
                    }`}
                  >
                    {escuchando ? (
                      <>
                        <span className="flex gap-0.5 items-end h-4">
                          {[1, 2, 3, 4].map((i) => (
                            <span
                              key={i}
                              className="w-1 bg-white rounded-full animate-bounce"
                              style={{
                                height: `${8 + i * 3}px`,
                                animationDelay: `${i * 0.1}s`,
                              }}
                            />
                          ))}
                        </span>
                        Detener
                      </>
                    ) : (
                      <>
                        <Mic size={16} /> Iniciar dictado
                      </>
                    )}
                  </button>
                  <button
                    onClick={simularDictado}
                    disabled={simulandoTyping || escuchando}
                    className="text-xs text-gray-400 underline"
                  >
                    Simular dictado
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            onClick={guardarNota}
            disabled={!nota.trim()}
            className="mt-3 w-full bg-[#2563EB] text-white rounded-xl py-2 text-sm font-bold disabled:opacity-40 transition-all"
          >
            {confirmacion === "nota" ? "✓ Nota guardada" : "Guardar nota"}
          </button>
        </div>
      </section>

      {/* Modal doble barrera */}
      {modalAlergia && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 border-4 border-red-500">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-red-100 rounded-full p-3">
                <AlertTriangle size={28} className="text-red-600" />
              </div>
              <h2 className="text-red-700 font-bold text-lg leading-tight">
                ⚠️ ALERTA DE ALERGIA
              </h2>
            </div>
            <p className="text-gray-700 text-sm mb-2">
              El paciente <strong>{cama.paciente}</strong> es alérgico a{" "}
              <strong className="text-red-600 uppercase">{modalAlergia.alergeno}</strong>.
            </p>
            <p className="text-red-600 font-bold text-sm mb-6">
              Administración bloqueada por sistema de doble barrera farmacológica.
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setModalAlergia(null)}
                className="w-full bg-gray-100 text-gray-800 font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors"
              >
                Cancelar administración
              </button>
              <button
                onClick={() => {
                  dispatch({ type: "OVERRIDE_BARRERA", camaId: cama.id, medId: modalAlergia.medId });
                  setModalAlergia(null);
                  setConfirmacion(modalAlergia.medId);
                  setTimeout(() => setConfirmacion(null), 2500);
                }}
                className="w-full bg-red-600 text-white font-bold py-3 rounded-xl hover:bg-red-700 transition-colors text-sm"
              >
                Anular barrera (registrar override)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal ficha farmacológica */}
      {fichaFarma && (() => {
        const ficha = buscarFicha(fichaFarma);
        return ficha ? (
          <FichaFarmacologicaModal
            ficha={ficha}
            alergiasPaciente={cama.alergias}
            onClose={() => setFichaFarma(null)}
          />
        ) : null;
      })()}
    </div>
  );
}
