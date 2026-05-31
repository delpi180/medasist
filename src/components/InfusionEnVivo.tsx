import { useState, useEffect, useRef } from "react";
import { Droplets, Pause, Play, Square, Edit2, Check, X, Zap } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { Infusion } from "../types";

interface Props {
  camaId: string;
  infusion: Infusion;
}

function formatHMS(segundos: number): string {
  if (segundos <= 0) return "00:00:00";
  const h = Math.floor(segundos / 3600);
  const m = Math.floor((segundos % 3600) / 60);
  const s = Math.floor(segundos % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function calcElapsedMs(infusion: Infusion, velocidad: number): number {
  const corriendo = infusion.activa && !infusion.pausada;
  const sinceLastStartMs = corriendo ? (Date.now() - infusion.inicio) * velocidad : 0;
  return infusion.tiempoAcumuladoMs + sinceLastStartMs;
}

export function InfusionEnVivo({ camaId, infusion }: Props) {
  const { dispatch, state } = useApp();
  const velocidad = state.velocidadDemo;
  const [, setTick] = useState(0);
  const [editandoRitmo, setEditandoRitmo] = useState(false);
  const [nuevoRitmo, setNuevoRitmo] = useState(String(infusion.ritmoGttMin));
  const alertaFiredRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const duracionTotalMs = ((infusion.volumenTotalMl * infusion.factorGoteo) / infusion.ritmoGttMin) * 60 * 1000;
  const elapsedMs = calcElapsedMs(infusion, velocidad);
  const restanteMs = Math.max(0, duracionTotalMs - elapsedMs);
  const restanteS = restanteMs / 1000;
  const progresoPct = Math.min((elapsedMs / duracionTotalMs) * 100, 100);
  const volumenRestante = Math.max(0, infusion.volumenTotalMl * (1 - elapsedMs / duracionTotalMs));
  const mlPorHora = ((infusion.ritmoGttMin / infusion.factorGoteo) * 60).toFixed(1);

  const avisoMin = infusion.avisoAnticipadoMin ?? 10;
  const finalizado = restanteS <= 0 && infusion.activa;
  const porFinalizar = restanteS > 0 && restanteS <= avisoMin * 60;
  const colorEstado = finalizado ? "#DC2626" : porFinalizar ? "#F59E0B" : "#16A34A";
  const avisoRef = useRef(false);

  useEffect(() => {
    alertaFiredRef.current = false;
    avisoRef.current = infusion.avisoAnticipadoEmitido;
  }, [camaId, infusion.avisoAnticipadoEmitido]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (infusion.activa && !infusion.pausada) {
      intervalRef.current = setInterval(() => {
        setTick((t) => t + 1);
      }, 1000 / velocidad);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [infusion.activa, infusion.pausada, infusion.inicio, velocidad]);

  // Aviso anticipado
  useEffect(() => {
    if (porFinalizar && !finalizado && !infusion.avisoAnticipadoEmitido && !avisoRef.current) {
      avisoRef.current = true;
      dispatch({ type: "AVISO_ANTICIPADO_INFUSION", camaId });
    }
  }, [porFinalizar, finalizado, infusion.avisoAnticipadoEmitido, camaId, dispatch]);

  // Disparar alerta cuando llega a 0
  useEffect(() => {
    if (finalizado && !alertaFiredRef.current) {
      alertaFiredRef.current = true;
      dispatch({ type: "FIN_INFUSION_ALERTA", camaId });
    }
  }, [finalizado, camaId, dispatch]);

  function guardarRitmo() {
    const r = Number(nuevoRitmo);
    if (r > 0) dispatch({ type: "EDITAR_RITMO", camaId, nuevoRitmo: r });
    setEditandoRitmo(false);
  }

  return (
    <div
      className="rounded-2xl p-4 border-2 mb-4"
      style={{ borderColor: colorEstado, background: `${colorEstado}08` }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplets size={18} style={{ color: colorEstado }} />
          <span className="font-bold text-sm text-[#0F2A4A]">Infusión en curso</span>
          {finalizado && (
            <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full animate-pulse">
              FINALIZADA
            </span>
          )}
          {porFinalizar && !finalizado && (
            <span className="text-xs font-bold text-amber-600 bg-amber-100 px-2 py-0.5 rounded-full">
              ⏳ Aviso {avisoMin} min
            </span>
          )}
        </div>
        {/* Velocidad demo */}
        <button
          onClick={() => dispatch({ type: "SET_VELOCIDAD_DEMO", velocidad: velocidad === 1 ? 10 : 1 })}
          className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-lg border transition-colors ${
            velocidad === 10
              ? "bg-purple-100 text-purple-700 border-purple-300"
              : "bg-gray-100 text-gray-500 border-gray-200"
          }`}
        >
          <Zap size={11} /> x{velocidad}
        </button>
      </div>

      {/* Medicamento */}
      <p className="text-[#0F2A4A] font-semibold text-base mb-3">{infusion.medicamento}</p>

      {/* Countdown + barra */}
      <div className="bg-white rounded-xl p-3 mb-3 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Tiempo restante</p>
            <p
              className={`text-3xl font-bold font-mono ${finalizado ? "animate-pulse" : ""}`}
              style={{ color: colorEstado }}
            >
              {finalizado ? "00:00:00" : formatHMS(restanteS)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 mb-0.5">Vol. restante</p>
            <p className="text-lg font-bold text-[#0F2A4A]">
              {volumenRestante.toFixed(0)}
              <span className="text-sm font-normal"> ml</span>
            </p>
          </div>
        </div>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-1">
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${progresoPct}%`,
              background: `linear-gradient(90deg, ${colorEstado}, ${colorEstado}99)`,
            }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-400">
          <span>Inicio</span>
          <span>End of Infusion</span>
        </div>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-white rounded-xl p-2 text-center shadow-sm">
          <p className="text-[10px] text-gray-400">Total</p>
          <p className="font-bold text-sm text-[#0F2A4A]">{infusion.volumenTotalMl} ml</p>
        </div>
        <div className="bg-white rounded-xl p-2 text-center shadow-sm">
          <p className="text-[10px] text-gray-400">ml/hora</p>
          <p className="font-bold text-sm text-[#1FA39A]">{mlPorHora}</p>
        </div>
        <div className="bg-white rounded-xl p-2 text-center shadow-sm">
          {editandoRitmo ? (
            <div className="flex items-center gap-1">
              <input
                type="number"
                value={nuevoRitmo}
                onChange={(e) => setNuevoRitmo(e.target.value)}
                className="w-12 border border-teal-400 rounded text-xs text-center p-0.5 focus:outline-none"
                min={1}
              />
              <button onClick={guardarRitmo} className="text-green-500"><Check size={12} /></button>
              <button onClick={() => setEditandoRitmo(false)} className="text-red-400"><X size={12} /></button>
            </div>
          ) : (
            <button onClick={() => { setNuevoRitmo(String(infusion.ritmoGttMin)); setEditandoRitmo(true); }} className="w-full">
              <p className="text-[10px] text-gray-400">gtt/min</p>
              <p className="font-bold text-sm text-[#2563EB] flex items-center justify-center gap-1">
                {infusion.ritmoGttMin} <Edit2 size={9} className="opacity-50" />
              </p>
            </button>
          )}
        </div>
      </div>

      {/* Controles */}
      {infusion.activa && (
        <div className="flex gap-2">
          {infusion.pausada ? (
            <button
              onClick={() => dispatch({ type: "REANUDAR_INFUSION", camaId })}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 text-white py-2 rounded-xl text-sm font-bold hover:bg-green-600 transition-colors"
            >
              <Play size={15} /> Reanudar
            </button>
          ) : (
            <button
              onClick={() => dispatch({ type: "PAUSAR_INFUSION", camaId })}
              className="flex-1 flex items-center justify-center gap-2 bg-amber-400 text-white py-2 rounded-xl text-sm font-bold hover:bg-amber-500 transition-colors"
            >
              <Pause size={15} /> Pausar
            </button>
          )}
          <button
            onClick={() => dispatch({ type: "DETENER_INFUSION", camaId })}
            className="flex items-center justify-center gap-1.5 bg-red-500 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-red-600 transition-colors"
          >
            <Square size={14} /> Detener
          </button>
        </div>
      )}

      {finalizado && (
        <div className="mt-3 bg-red-100 border border-red-300 rounded-xl p-3 text-center">
          <p className="text-red-700 font-bold text-sm">🚨 INFUSIÓN FINALIZADA — revisar vía IV</p>
          <p className="text-red-500 text-xs mt-0.5">Alerta enviada al Centro de Alertas</p>
        </div>
      )}
    </div>
  );
}

// Mini-indicador para las tarjetas del panel
export function MiniIndicadorInfusion({ camaId, infusion }: Props) {
  const { state } = useApp();
  const velocidad = state.velocidadDemo;
  const [, setTick] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (infusion.activa && !infusion.pausada) {
      intervalRef.current = setInterval(() => setTick((t) => t + 1), 1000 / velocidad);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [infusion.activa, infusion.pausada, infusion.inicio, velocidad]);

  const duracionTotalMs = ((infusion.volumenTotalMl * infusion.factorGoteo) / infusion.ritmoGttMin) * 60 * 1000;
  const elapsedMs = calcElapsedMs(infusion, velocidad);
  const restanteS = Math.max(0, (duracionTotalMs - elapsedMs) / 1000);
  const finalizado = restanteS <= 0;
  const porFinalizar = restanteS > 0 && restanteS <= 600;
  const color = finalizado ? "#DC2626" : porFinalizar ? "#F59E0B" : "#3B82F6";

  // formato corto: si >1h → "1h 5m", si <1h → "MM:SS"
  function formatCorto(s: number): string {
    if (s <= 0) return "FIN";
    if (s >= 3600) return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  }

  // supress unused variable warning
  void camaId;

  return (
    <span className="flex items-center gap-0.5 text-xs font-bold" style={{ color }}>
      <Droplets size={11} /> {formatCorto(restanteS)}
    </span>
  );
}
