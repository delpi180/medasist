import React, { createContext, useContext, useReducer } from "react";
import type { Cama, EntradaRegistro, Alerta, Tarea, EstadoTarea, Infusion, RegistroVital } from "../types";
import { camasIniciales, tareasIniciales, enfermeroActual, enfermerosCompañeros } from "../data/mock";

interface AppState {
  camas: Cama[];
  registro: EntradaRegistro[];
  alertas: Alerta[];
  tareas: Tarea[];
  turnoEntregado: boolean;
  velocidadDemo: 1 | 10;
}

type Action =
  | { type: "ADMINISTRAR_MED"; camaId: string; medId: string }
  | { type: "OVERRIDE_BARRERA"; camaId: string; medId: string }
  | { type: "AGREGAR_NOTA"; camaId: string; nota: string; porVoz: boolean }
  | { type: "RECONOCER_ALERTA"; alertaId: string }
  | { type: "AGREGAR_ALERTA_ALERGIA"; camaId: string; mensaje: string }
  | { type: "CAMBIAR_ESTADO_TAREA"; tareaId: string; estado: EstadoTarea }
  | { type: "ENTREGAR_TURNO"; companeroNombre: string; notas: string }
  | { type: "AGREGAR_CAMA"; cama: Cama }
  | { type: "INICIAR_INFUSION"; camaId: string; infusion: Omit<Infusion, "inicio" | "tiempoAcumuladoMs" | "activa" | "pausada" | "avisoAnticipadoEmitido"> }
  | { type: "PAUSAR_INFUSION"; camaId: string }
  | { type: "REANUDAR_INFUSION"; camaId: string }
  | { type: "DETENER_INFUSION"; camaId: string }
  | { type: "EDITAR_RITMO"; camaId: string; nuevoRitmo: number }
  | { type: "FIN_INFUSION_ALERTA"; camaId: string }
  | { type: "SET_VELOCIDAD_DEMO"; velocidad: 1 | 10 }
  | { type: "REGISTRAR_VITALES"; camaId: string; vitales: RegistroVital }
  | { type: "AVISO_ANTICIPADO_INFUSION"; camaId: string }
  | { type: "RESET" };

function generarAlertas(camas: Cama[]): Alerta[] {
  const alertas: Alerta[] = [];
  const ahora = new Date();

  camas.forEach((cama) => {
    cama.medicamentos.forEach((med) => {
      if (!med.administrado) {
        const [h, m] = med.hora.split(":").map(Number);
        const horaMed = new Date();
        horaMed.setHours(h, m, 0, 0);
        if (horaMed < ahora) {
          alertas.push({
            id: `alerta-med-${cama.id}-${med.id}`,
            camaId: cama.id,
            tipo: "medicacion_pendiente",
            severidad: "alta",
            mensaje: `${med.nombre} pendiente (programado ${med.hora}) — Cama ${cama.id}, ${cama.paciente}`,
            reconocida: false,
            timestamp: new Date(),
          });
        }
      }
    });
  });

  return alertas;
}

function marcarTareasPorMed(tareas: Tarea[], medId: string): Tarea[] {
  return tareas.map((t) =>
    t.medId === medId && t.estado !== "completada" ? { ...t, estado: "completada" as EstadoTarea } : t
  );
}

function updateCama(camas: Cama[], camaId: string, fn: (c: Cama) => Cama): Cama[] {
  return camas.map((c) => (c.id === camaId ? fn(c) : c));
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADMINISTRAR_MED": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const med = cama.medicamentos.find((m) => m.id === action.medId)!;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `Medicamento administrado: ${med.nombre} ${med.dosis} — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: "medicacion",
      };
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => ({
          ...c, medicamentos: c.medicamentos.map((m) => m.id === action.medId ? { ...m, administrado: true } : m),
        })),
        tareas: marcarTareasPorMed(state.tareas, action.medId),
        registro: [entrada, ...state.registro],
      };
    }

    case "OVERRIDE_BARRERA": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const med = cama.medicamentos.find((m) => m.id === action.medId)!;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `⚠️ OVERRIDE de barrera farmacológica: ${med.nombre} administrado con alergia conocida — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: "override",
      };
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => ({
          ...c, medicamentos: c.medicamentos.map((m) => m.id === action.medId ? { ...m, administrado: true } : m),
        })),
        tareas: marcarTareasPorMed(state.tareas, action.medId),
        registro: [entrada, ...state.registro],
      };
    }

    case "AGREGAR_NOTA": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `${action.porVoz ? "🎙️ [Voz] " : "✏️ [Manual] "}${action.nota} — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: action.porVoz ? "voz" : "manual",
      };
      return { ...state, registro: [entrada, ...state.registro] };
    }

    case "RECONOCER_ALERTA": {
      const alerta = state.alertas.find((a) => a.id === action.alertaId)!;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `Alerta reconocida: ${alerta.mensaje}`,
        camaId: alerta.camaId, tipo: "alerta",
      };
      return {
        ...state,
        alertas: state.alertas.map((a) => a.id === action.alertaId ? { ...a, reconocida: true } : a),
        registro: [entrada, ...state.registro],
      };
    }

    case "AGREGAR_ALERTA_ALERGIA": {
      if (state.alertas.some((a) => a.camaId === action.camaId && a.tipo === "alergia" && !a.reconocida)) return state;
      const nueva: Alerta = {
        id: crypto.randomUUID(), camaId: action.camaId, tipo: "alergia", severidad: "alta",
        mensaje: action.mensaje, reconocida: false, timestamp: new Date(),
      };
      return { ...state, alertas: [nueva, ...state.alertas] };
    }

    case "CAMBIAR_ESTADO_TAREA": {
      const tarea = state.tareas.find((t) => t.id === action.tareaId)!;
      const cama = state.camas.find((c) => c.id === tarea.camaId);
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: action.estado === "completada"
          ? `✅ Tarea completada: "${tarea.titulo}" — Cama ${tarea.camaId}${cama ? `, ${cama.paciente}` : ""}`
          : `🔄 Tarea actualizada a "${action.estado}": "${tarea.titulo}" — Cama ${tarea.camaId}`,
        camaId: tarea.camaId, tipo: "nota",
      };
      return {
        ...state,
        tareas: state.tareas.map((t) => t.id === action.tareaId ? { ...t, estado: action.estado } : t),
        registro: [entrada, ...state.registro],
      };
    }

    case "ENTREGAR_TURNO": {
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `🤝 Turno entregado a ${action.companeroNombre}${action.notas ? ` — Nota: "${action.notas}"` : ""}`,
        camaId: "—", tipo: "nota",
      };
      return { ...state, turnoEntregado: true, registro: [entrada, ...state.registro] };
    }

    case "AGREGAR_CAMA": {
      if (state.camas.some((c) => c.id === action.cama.id)) return state;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `🛏️ Nueva Cama ${action.cama.id} registrada — ${action.cama.paciente}, ${action.cama.diagnostico}`,
        camaId: action.cama.id, tipo: "nota",
      };
      return {
        ...state,
        camas: [...state.camas, action.cama],
        registro: [entrada, ...state.registro],
      };
    }

    case "INICIAR_INFUSION": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const nuevaInfusion: Infusion = {
        ...action.infusion, activa: true, pausada: false,
        inicio: Date.now(), tiempoAcumuladoMs: 0,
        avisoAnticipadoEmitido: false,
      };
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `💧 Infusión iniciada: ${action.infusion.medicamento} ${action.infusion.volumenTotalMl}ml — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: "nota",
      };
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => ({ ...c, infusion: nuevaInfusion })),
        registro: [entrada, ...state.registro],
      };
    }

    case "PAUSAR_INFUSION": {
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => {
          if (!c.infusion || c.infusion.pausada) return c;
          return {
            ...c,
            infusion: {
              ...c.infusion,
              pausada: true,
              tiempoAcumuladoMs: c.infusion.tiempoAcumuladoMs + (Date.now() - c.infusion.inicio),
            },
          };
        }),
      };
    }

    case "REANUDAR_INFUSION": {
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => {
          if (!c.infusion || !c.infusion.pausada) return c;
          return { ...c, infusion: { ...c.infusion, pausada: false, inicio: Date.now() } };
        }),
      };
    }

    case "DETENER_INFUSION": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `⏹️ Infusión detenida manualmente — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: "nota",
      };
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => ({ ...c, infusion: undefined })),
        registro: [entrada, ...state.registro],
      };
    }

    case "EDITAR_RITMO": {
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => {
          if (!c.infusion) return c;
          // Conservar el volumen ya infundido calculando cuánto queda
          const transcurridoMs = c.infusion.tiempoAcumuladoMs + (c.infusion.pausada ? 0 : Date.now() - c.infusion.inicio);
          const duracionTotalMs = ((c.infusion.volumenTotalMl * c.infusion.factorGoteo) / c.infusion.ritmoGttMin) * 60 * 1000;
          const progreso = Math.min(transcurridoMs / duracionTotalMs, 1);
          const volumenRestante = c.infusion.volumenTotalMl * (1 - progreso);
          // Recalcular duración con nuevo ritmo y volumen restante
          const nuevaDuracionMin = (volumenRestante * c.infusion.factorGoteo) / action.nuevoRitmo;
          return {
            ...c,
            infusion: {
              ...c.infusion,
              ritmoGttMin: action.nuevoRitmo,
              volumenTotalMl: volumenRestante,
              inicio: Date.now(),
              tiempoAcumuladoMs: 0,
              // duracionTotalMin derivada de nuevaDuracionMin (usada solo para display)
              _nuevaDuracion: nuevaDuracionMin, // campo ignorado, recalculado en componente
            } as Infusion,
          };
        }),
      };
    }

    case "FIN_INFUSION_ALERTA": {
      const cama = state.camas.find((c) => c.id === action.camaId);
      if (!cama) return state;
      const yaExiste = state.alertas.some(
        (a) => a.camaId === action.camaId && a.tipo === "fin_infusion" && !a.reconocida
      );
      if (yaExiste) return state;
      const alerta: Alerta = {
        id: crypto.randomUUID(), camaId: action.camaId, tipo: "fin_infusion", severidad: "alta",
        mensaje: `💧 INFUSIÓN FINALIZADA — revisar vía. Cama ${cama.id}, ${cama.paciente}`,
        reconocida: false, timestamp: new Date(),
      };
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `🚨 Infusión finalizada — Cama ${cama.id}, ${cama.paciente}. Revisar vía IV.`,
        camaId: action.camaId, tipo: "alerta",
      };
      return {
        ...state,
        alertas: [alerta, ...state.alertas],
        registro: [entrada, ...state.registro],
        camas: updateCama(state.camas, action.camaId, (c) => ({
          ...c, infusion: c.infusion ? { ...c.infusion, activa: false } : undefined,
        })),
      };
    }

    case "SET_VELOCIDAD_DEMO":
      return { ...state, velocidadDemo: action.velocidad };

    case "REGISTRAR_VITALES": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `📊 Control de vitales registrado — FC ${action.vitales.fc} lpm, PA ${action.vitales.pas}/${action.vitales.pad}, Temp ${action.vitales.temp}°C, SpO₂ ${action.vitales.spo2}% — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: "nota",
      };
      return {
        ...state,
        camas: updateCama(state.camas, action.camaId, (c) => ({
          ...c,
          vitales: { fc: action.vitales.fc, pas: action.vitales.pas, pad: action.vitales.pad, temp: action.vitales.temp, spo2: action.vitales.spo2 },
          historialVitales: [...c.historialVitales, action.vitales],
        })),
        registro: [entrada, ...state.registro],
      };
    }

    case "AVISO_ANTICIPADO_INFUSION": {
      const cama = state.camas.find((c) => c.id === action.camaId);
      if (!cama?.infusion || cama.infusion.avisoAnticipadoEmitido) return state;
      const restanteMin = Math.ceil(
        (((cama.infusion.volumenTotalMl * cama.infusion.factorGoteo) / cama.infusion.ritmoGttMin) * 60 * 1000
          - cama.infusion.tiempoAcumuladoMs) / 60000
      );
      const alerta: Alerta = {
        id: crypto.randomUUID(), camaId: action.camaId,
        tipo: "infusion_anticipada", severidad: "media",
        mensaje: `⏳ Infusión por agotarse — Cama ${cama.id}, ${cama.paciente}: quedan ~${restanteMin} min. Prepare el cambio de frasco.`,
        reconocida: false, timestamp: new Date(),
      };
      const entrada: EntradaRegistro = {
        id: crypto.randomUUID(), timestamp: new Date(),
        descripcion: `⏳ Aviso anticipado: infusión por agotarse en ~${restanteMin} min — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId, tipo: "alerta",
      };
      return {
        ...state,
        alertas: [alerta, ...state.alertas],
        registro: [entrada, ...state.registro],
        camas: updateCama(state.camas, action.camaId, (c) => ({
          ...c, infusion: c.infusion ? { ...c.infusion, avisoAnticipadoEmitido: true } : undefined,
        })),
      };
    }

    case "RESET":
      return estadoInicial();

    default:
      return state;
  }
}

function estadoInicial(): AppState {
  return {
    camas: camasIniciales,
    registro: [],
    alertas: generarAlertas(camasIniciales),
    tareas: tareasIniciales,
    turnoEntregado: false,
    velocidadDemo: 1,
  };
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
  enfermero: typeof enfermeroActual;
  companeros: typeof enfermerosCompañeros;
} | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, estadoInicial);
  return (
    <AppContext.Provider value={{ state, dispatch, enfermero: enfermeroActual, companeros: enfermerosCompañeros }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp fuera de AppProvider");
  return ctx;
}
