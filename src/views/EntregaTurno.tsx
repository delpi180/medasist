import { useState, useRef } from "react";
import { X, Copy, Share2, CheckCircle, Mic, ChevronDown } from "lucide-react";
import { useApp } from "../context/AppContext";

interface Props {
  onClose: () => void;
  onConfirmar: () => void;
}

declare global {
  interface Window {
    webkitSpeechRecognition: new () => SpeechRecognitionLocal;
  }
}

interface SpeechRecognitionLocal extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: { length: number; [i: number]: { [i: number]: { transcript: string } } } }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
}

export function EntregaTurno({ onClose, onConfirmar }: Props) {
  const { state, dispatch, enfermero, companeros } = useApp();
  const [companeroId, setCompaneroId] = useState(companeros[0].id);
  const [notas, setNotas] = useState("");
  const [escuchando, setEscuchando] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [confirmado, setConfirmado] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLocal | null>(null);

  const companero = companeros.find((c) => c.id === companeroId)!;
  const ahora = new Date();

  const camasAsignadas = state.camas.filter((c) =>
    enfermero.camasAsignadas.includes(c.id)
  );

  const tareasPendientes = state.tareas.filter(
    (t) =>
      enfermero.camasAsignadas.includes(t.camaId) &&
      t.estado !== "completada"
  );

  const alertasSinReconocer = state.alertas.filter(
    (a) => !a.reconocida && enfermero.camasAsignadas.includes(a.camaId)
  );

  function notasDeEvolucion(camaId: string): string {
    const entradas = state.registro.filter(
      (r) => r.camaId === camaId && (r.tipo === "voz" || r.tipo === "manual")
    );
    if (entradas.length === 0) return "Sin notas registradas.";
    return entradas[0].descripcion.replace(/^.*?\] /, "").replace(/ — Cama.*$/, "");
  }

  function generarResumen(): string {
    const fecha = ahora.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
    const hora = ahora.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });

    let txt = `ENTREGA DE TURNO — MedAssist\n`;
    txt += `Sala: ${enfermero.sala} | Turno: ${enfermero.turno} | ${fecha} ${hora}\n`;
    txt += `Entrega: ${enfermero.nombre}  →  Recibe: ${companero.nombre}\n\n`;

    txt += `CAMAS (${camasAsignadas.length}):\n`;
    camasAsignadas.forEach((c) => {
      const pendMeds = c.medicamentos.filter((m) => !m.administrado);
      txt += `• Cama ${c.id} — ${c.paciente}, ${c.edad}a — ${c.diagnostico} — Estado: ${c.estado.toUpperCase()}`;
      if (c.alergias.length > 0) txt += ` | ⚠️ Alergia: ${c.alergias.join(", ")}`;
      txt += "\n";
      if (pendMeds.length > 0)
        txt += `  Pendiente: ${pendMeds.length} medicamento(s) (${pendMeds.map((m) => `${m.nombre} ${m.hora}`).join(", ")})\n`;
      if (c.infusion?.activa) txt += `  Infusión IV activa — verificar continuidad\n`;
      const nota = notasDeEvolucion(c.id);
      txt += `  Nota: ${nota}\n`;
    });

    if (tareasPendientes.length > 0) {
      txt += `\nTAREAS PENDIENTES PARA EL SIGUIENTE TURNO:\n`;
      tareasPendientes.forEach((t, i) => {
        txt += `${i + 1}. [${t.hora}] ${t.titulo} — Cama ${t.camaId} (${t.prioridad})\n`;
      });
    }

    txt += `\nALERTAS SIN RECONOCER: ${alertasSinReconocer.length}`;
    if (notas.trim()) txt += `\n\nNOTAS ADICIONALES:\n${notas}`;

    return txt;
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(generarResumen());
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      /* silencio */
    }
  }

  async function compartir() {
    const texto = generarResumen();
    if (navigator.share) {
      try {
        await navigator.share({ title: "Entrega de Turno — MedAssist", text: texto });
      } catch {
        /* cancelado */
      }
    } else {
      await copiar();
    }
  }

  function confirmar() {
    dispatch({
      type: "ENTREGAR_TURNO",
      companeroNombre: companero.nombre,
      notas: notas.trim(),
    });
    setConfirmado(true);
    setTimeout(() => {
      onConfirmar();
    }, 2000);
  }

  function toggleVoz() {
    const SR = window.webkitSpeechRecognition ?? (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLocal }).SpeechRecognition;
    if (!SR) return;
    if (escuchando) {
      recognitionRef.current?.stop();
      setEscuchando(false);
      return;
    }
    const rec = new SR();
    rec.lang = "es-PE";
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (e) => {
      let texto = "";
      for (let i = 0; i < e.results.length; i++) texto += e.results[i][0].transcript;
      setNotas(texto);
    };
    rec.onerror = () => setEscuchando(false);
    rec.onend = () => setEscuchando(false);
    recognitionRef.current = rec;
    rec.start();
    setEscuchando(true);
  }

  const resumen = generarResumen();
  const estadoColor: Record<string, string> = { estable: "#16A34A", atencion: "#F59E0B", critico: "#DC2626" };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[90dvh] flex flex-col">
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 rounded-t-3xl shrink-0"
          style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
        >
          <div>
            <h2 className="text-white font-bold text-lg">Entrega de Turno</h2>
            <p className="text-white/70 text-xs">{enfermero.nombre} → {companero.nombre}</p>
          </div>
          <button onClick={onClose} className="bg-white/20 rounded-full p-2 text-white hover:bg-white/30">
            <X size={18} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">

          {/* Destinatario */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
              Recibe el turno
            </label>
            <div className="relative">
              <select
                value={companeroId}
                onChange={(e) => setCompaneroId(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm font-semibold text-[#0F2A4A] appearance-none focus:outline-none focus:ring-2 focus:ring-teal-400 bg-white"
              >
                {companeros.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre} — {c.turno}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Resumen por camas */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Resumen de camas asignadas
            </p>
            <div className="space-y-2">
              {camasAsignadas.map((c) => {
                const pendMeds = c.medicamentos.filter((m) => !m.administrado);
                return (
                  <div key={c.id} className="bg-gray-50 rounded-xl p-3 border-l-4" style={{ borderColor: estadoColor[c.estado] }}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-[#0F2A4A]">Cama {c.id} — {c.paciente}</span>
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ color: estadoColor[c.estado], background: `${estadoColor[c.estado]}18` }}>
                        {c.estado}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">{c.diagnostico}</p>
                    {c.alergias.length > 0 && (
                      <p className="text-xs text-red-600 font-bold mt-0.5">⚠ Alergia: {c.alergias.join(", ")}</p>
                    )}
                    {pendMeds.length > 0 && (
                      <p className="text-xs text-amber-600 mt-0.5">
                        {pendMeds.length} med. pendiente(s): {pendMeds.map((m) => `${m.nombre} (${m.hora})`).join(", ")}
                      </p>
                    )}
                    {c.infusion?.activa && <p className="text-xs text-blue-500 mt-0.5">Infusión IV activa</p>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tareas pendientes */}
          {tareasPendientes.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                Tareas pendientes para el siguiente turno ({tareasPendientes.length})
              </p>
              <div className="space-y-1">
                {tareasPendientes.map((t) => (
                  <div key={t.id} className="flex items-center gap-2 text-xs bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                    <span className="text-gray-400 font-mono">{t.hora}</span>
                    <span className="flex-1 text-[#0F2A4A]">{t.titulo} — Cama {t.camaId}</span>
                    <span className={`font-bold ${t.prioridad === "alta" ? "text-red-500" : t.prioridad === "media" ? "text-amber-500" : "text-gray-400"}`}>
                      {t.prioridad}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Alertas sin reconocer */}
          {alertasSinReconocer.length > 0 && (
            <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <p className="text-xs font-bold text-red-600">
                ⚠ {alertasSinReconocer.length} alerta(s) sin reconocer en tus camas
              </p>
            </div>
          )}

          {/* Notas adicionales */}
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide block mb-1">
              Notas para el compañero/a
            </label>
            <div className="relative">
              <textarea
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Escribe o dicta observaciones adicionales..."
                rows={3}
                className="w-full border border-gray-200 rounded-xl p-3 pr-12 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button
                onClick={toggleVoz}
                className={`absolute right-3 bottom-3 rounded-full p-1.5 transition-colors ${escuchando ? "bg-red-500 text-white" : "bg-gray-100 text-gray-500"}`}
              >
                <Mic size={14} />
              </button>
            </div>
          </div>

          {/* Texto resumen */}
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
              Vista previa del resumen
            </p>
            <pre className="bg-gray-50 border border-gray-100 rounded-xl p-3 text-xs text-gray-600 whitespace-pre-wrap font-mono leading-relaxed max-h-40 overflow-y-auto">
              {resumen}
            </pre>
          </div>
        </div>

        {/* Acciones */}
        <div className="px-5 py-4 border-t border-gray-100 space-y-2 shrink-0">
          {confirmado ? (
            <div className="flex items-center justify-center gap-2 py-3 text-green-600 font-bold">
              <CheckCircle size={20} /> Turno entregado a {companero.nombre}
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                <button
                  onClick={copiar}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 py-2.5 rounded-xl text-sm font-semibold text-[#0F2A4A] hover:bg-gray-50 transition-colors"
                >
                  {copiado ? <><CheckCircle size={15} className="text-green-500" /> Copiado</> : <><Copy size={15} /> Copiar</>}
                </button>
                <button
                  onClick={compartir}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 py-2.5 rounded-xl text-sm font-semibold text-[#0F2A4A] hover:bg-gray-50 transition-colors"
                >
                  <Share2 size={15} /> Compartir
                </button>
              </div>
              <button
                onClick={confirmar}
                className="w-full py-3.5 rounded-xl font-bold text-white text-sm transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
              >
                Confirmar entrega de turno
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
