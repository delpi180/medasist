import React, { createContext, useContext, useReducer } from "react";
import type { Cama, EntradaRegistro, Alerta, Tarea, EstadoTarea } from "../types";
import { camasIniciales, tareasIniciales, enfermeroActual, enfermerosCompañeros } from "../data/mock";

interface AppState {
  camas: Cama[];
  registro: EntradaRegistro[];
  alertas: Alerta[];
  tareas: Tarea[];
  turnoEntregado: boolean;
}

type Action =
  | { type: "ADMINISTRAR_MED"; camaId: string; medId: string }
  | { type: "OVERRIDE_BARRERA"; camaId: string; medId: string }
  | { type: "AGREGAR_NOTA"; camaId: string; nota: string; porVoz: boolean }
  | { type: "RECONOCER_ALERTA"; alertaId: string }
  | { type: "AGREGAR_ALERTA_ALERGIA"; camaId: string; mensaje: string }
  | { type: "CAMBIAR_ESTADO_TAREA"; tareaId: string; estado: EstadoTarea }
  | { type: "ENTREGAR_TURNO"; companeroNombre: string; notas: string }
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

    if (cama.infusionActiva) {
      alertas.push({
        id: `alerta-inf-${cama.id}`,
        camaId: cama.id,
        tipo: "fin_infusion",
        severidad: "media",
        mensaje: `Infusión activa próxima a finalizar — Cama ${cama.id}, ${cama.paciente}`,
        reconocida: false,
        timestamp: new Date(),
      });
    }
  });

  return alertas;
}

function marcarTareasPorMed(tareas: Tarea[], medId: string): Tarea[] {
  return tareas.map((t) =>
    t.medId === medId && t.estado !== "completada"
      ? { ...t, estado: "completada" as EstadoTarea }
      : t
  );
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADMINISTRAR_MED": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const med = cama.medicamentos.find((m) => m.id === action.medId)!;
      const nuevaEntrada: EntradaRegistro = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        descripcion: `Medicamento administrado: ${med.nombre} ${med.dosis} — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId,
        tipo: "medicacion",
      };
      return {
        ...state,
        camas: state.camas.map((c) =>
          c.id === action.camaId
            ? { ...c, medicamentos: c.medicamentos.map((m) => m.id === action.medId ? { ...m, administrado: true } : m) }
            : c
        ),
        tareas: marcarTareasPorMed(state.tareas, action.medId),
        registro: [nuevaEntrada, ...state.registro],
      };
    }

    case "OVERRIDE_BARRERA": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const med = cama.medicamentos.find((m) => m.id === action.medId)!;
      const nuevaEntrada: EntradaRegistro = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        descripcion: `⚠️ OVERRIDE de barrera farmacológica: ${med.nombre} administrado con alergia conocida — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId,
        tipo: "override",
      };
      return {
        ...state,
        camas: state.camas.map((c) =>
          c.id === action.camaId
            ? { ...c, medicamentos: c.medicamentos.map((m) => m.id === action.medId ? { ...m, administrado: true } : m) }
            : c
        ),
        tareas: marcarTareasPorMed(state.tareas, action.medId),
        registro: [nuevaEntrada, ...state.registro],
      };
    }

    case "AGREGAR_NOTA": {
      const cama = state.camas.find((c) => c.id === action.camaId)!;
      const nuevaEntrada: EntradaRegistro = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        descripcion: `${action.porVoz ? "🎙️ [Voz] " : "✏️ [Manual] "}${action.nota} — Cama ${cama.id}, ${cama.paciente}`,
        camaId: action.camaId,
        tipo: action.porVoz ? "voz" : "manual",
      };
      return { ...state, registro: [nuevaEntrada, ...state.registro] };
    }

    case "RECONOCER_ALERTA": {
      const alerta = state.alertas.find((a) => a.id === action.alertaId)!;
      const nuevaEntrada: EntradaRegistro = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        descripcion: `Alerta reconocida: ${alerta.mensaje}`,
        camaId: alerta.camaId,
        tipo: "alerta",
      };
      return {
        ...state,
        alertas: state.alertas.map((a) => a.id === action.alertaId ? { ...a, reconocida: true } : a),
        registro: [nuevaEntrada, ...state.registro],
      };
    }

    case "AGREGAR_ALERTA_ALERGIA": {
      const yaExiste = state.alertas.some(
        (a) => a.camaId === action.camaId && a.tipo === "alergia" && !a.reconocida
      );
      if (yaExiste) return state;
      const nueva: Alerta = {
        id: crypto.randomUUID(),
        camaId: action.camaId,
        tipo: "alergia",
        severidad: "alta",
        mensaje: action.mensaje,
        reconocida: false,
        timestamp: new Date(),
      };
      return { ...state, alertas: [nueva, ...state.alertas] };
    }

    case "CAMBIAR_ESTADO_TAREA": {
      const tarea = state.tareas.find((t) => t.id === action.tareaId)!;
      const cama = state.camas.find((c) => c.id === tarea.camaId);
      const descripcion = action.estado === "completada"
        ? `✅ Tarea completada: "${tarea.titulo}" — Cama ${tarea.camaId}${cama ? `, ${cama.paciente}` : ""}`
        : `🔄 Tarea actualizada a "${action.estado}": "${tarea.titulo}" — Cama ${tarea.camaId}`;
      const nuevaEntrada: EntradaRegistro = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        descripcion,
        camaId: tarea.camaId,
        tipo: "nota",
      };
      return {
        ...state,
        tareas: state.tareas.map((t) => t.id === action.tareaId ? { ...t, estado: action.estado } : t),
        registro: [nuevaEntrada, ...state.registro],
      };
    }

    case "ENTREGAR_TURNO": {
      const nuevaEntrada: EntradaRegistro = {
        id: crypto.randomUUID(),
        timestamp: new Date(),
        descripcion: `🤝 Turno entregado a ${action.companeroNombre}${action.notas ? ` — Nota: "${action.notas}"` : ""}`,
        camaId: "—",
        tipo: "nota",
      };
      return {
        ...state,
        turnoEntregado: true,
        registro: [nuevaEntrada, ...state.registro],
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
