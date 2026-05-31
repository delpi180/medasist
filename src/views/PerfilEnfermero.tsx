import { useState } from "react";
import { Clock, CheckCircle2, Circle, Loader2, BedDouble, Bell, ArrowRight, ChevronRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import type { EstadoTarea, PrioridadTarea } from "../types";
import { EntregaTurno } from "./EntregaTurno";

type Filtro = "todas" | "pendiente" | "completada";

interface Props {
  onIrACama: (id: string) => void;
}

const prioridadColor: Record<PrioridadTarea, string> = {
  alta: "text-red-600 bg-red-50 border-red-200",
  media: "text-amber-600 bg-amber-50 border-amber-200",
  baja: "text-gray-500 bg-gray-50 border-gray-200",
};

const siguienteEstado: Record<EstadoTarea, EstadoTarea> = {
  pendiente: "en_progreso",
  en_progreso: "completada",
  completada: "pendiente",
};

const iconoEstado = {
  pendiente: <Circle size={20} className="text-gray-300" />,
  en_progreso: <Loader2 size={20} className="text-amber-500 animate-spin" />,
  completada: <CheckCircle2 size={20} className="text-green-500" />,
};

function Avatar({ nombre, color, size = 48 }: { nombre: string; color: string; size?: number }) {
  const iniciales = nombre
    .split(" ")
    .filter((p) => /[A-ZÁÉÍÓÚ]/.test(p[0]))
    .slice(0, 2)
    .map((p) => p[0])
    .join("");
  return (
    <div
      className="rounded-full flex items-center justify-center font-bold text-white shrink-0"
      style={{ width: size, height: size, background: color, fontSize: size * 0.33 }}
    >
      {iniciales}
    </div>
  );
}

export function PerfilEnfermero({ onIrACama }: Props) {
  const { state, dispatch, enfermero } = useApp();
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [mostrarEntrega, setMostrarEntrega] = useState(false);

  const tareasMias = state.tareas.filter((t) => enfermero.camasAsignadas.includes(t.camaId));
  const pendientes = tareasMias.filter((t) => t.estado === "pendiente").length;
  const enProgreso = tareasMias.filter((t) => t.estado === "en_progreso").length;
  const completadas = tareasMias.filter((t) => t.estado === "completada").length;
  const total = tareasMias.length;
  const progreso = total > 0 ? Math.round((completadas / total) * 100) : 0;

  const alertasActivas = state.alertas.filter(
    (a) => !a.reconocida && enfermero.camasAsignadas.includes(a.camaId)
  ).length;

  const tareasFiltradas = tareasMias
    .filter((t) => filtro === "todas" || t.estado === filtro)
    .sort((a, b) => a.hora.localeCompare(b.hora));

  return (
    <div className="pb-6">
      {/* Cabecera perfil */}
      <div
        className="px-5 pt-5 pb-6"
        style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
      >
        <div className="flex items-center gap-4">
          <Avatar nombre={enfermero.nombre} color="rgba(255,255,255,0.25)" size={60} />
          <div className="flex-1 min-w-0">
            <h2 className="text-white font-bold text-lg leading-tight truncate">{enfermero.nombre}</h2>
            <p className="text-white/80 text-sm">{enfermero.rol}</p>
            <p className="text-white/60 text-xs mt-0.5">{enfermero.turno}</p>
          </div>
          <div className="bg-white/20 rounded-xl px-3 py-1.5 text-center shrink-0">
            <p className="text-white font-bold text-xl leading-none">{enfermero.camasAsignadas.length}</p>
            <p className="text-white/70 text-[10px]">camas</p>
          </div>
        </div>
      </div>

      {/* Mini-dashboard */}
      <div className="px-4 -mt-3 mb-4">
        <div className="bg-white rounded-2xl shadow-sm p-4">
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-500">{pendientes + enProgreso}</p>
              <p className="text-xs text-gray-400 mt-0.5">Pendientes</p>
            </div>
            <div className="text-center border-x border-gray-100">
              <p className="text-2xl font-bold text-green-500">{completadas}</p>
              <p className="text-xs text-gray-400 mt-0.5">Completadas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-red-500">{alertasActivas}</p>
              <p className="text-xs text-gray-400 mt-0.5">Alertas</p>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs text-gray-400 mb-1">
              <span>Progreso del turno</span>
              <span className="font-semibold">{completadas} de {total} tareas</span>
            </div>
            <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progreso}%`,
                  background: "linear-gradient(90deg, #1FA39A, #2563EB)",
                }}
              />
            </div>
            <p className="text-right text-xs text-gray-400 mt-0.5">{progreso}%</p>
          </div>
        </div>
      </div>

      {/* Botón entregar turno */}
      <div className="px-4 mb-4">
        <button
          onClick={() => setMostrarEntrega(true)}
          className="w-full flex items-center justify-between px-5 py-4 rounded-2xl font-bold text-white shadow-md transition-all hover:opacity-90 active:scale-95"
          style={{ background: "linear-gradient(135deg, #1FA39A 0%, #2563EB 100%)" }}
        >
          <div className="flex items-center gap-3">
            <ArrowRight size={20} />
            <div className="text-left">
              <p className="text-base">Entregar turno</p>
              <p className="text-white/70 text-xs font-normal">Generar resumen automático</p>
            </div>
          </div>
          <ChevronRight size={18} className="opacity-70" />
        </button>
      </div>

      {/* Mis tareas */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[#0F2A4A] font-bold text-base">Mis tareas de hoy</h3>
        </div>

        {/* Filtros */}
        <div className="flex gap-2 mb-3">
          {(["todas", "pendiente", "completada"] as Filtro[]).map((f) => (
            <button
              key={f}
              onClick={() => setFiltro(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors capitalize ${
                filtro === f
                  ? "bg-[#1FA39A] text-white"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {f === "todas" ? "Todas" : f === "pendiente" ? "Pendientes" : "Completadas"}
            </button>
          ))}
        </div>

        {tareasFiltradas.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🎉</div>
            <p className="text-gray-400 font-medium">¡Todo al día!</p>
            <p className="text-gray-300 text-sm mt-1">No hay tareas pendientes</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tareasFiltradas.map((tarea) => {
              const cama = state.camas.find((c) => c.id === tarea.camaId);
              return (
                <div
                  key={tarea.id}
                  className={`bg-white rounded-2xl shadow-sm p-4 flex items-start gap-3 ${
                    tarea.estado === "completada" ? "opacity-60" : ""
                  }`}
                >
                  <button
                    onClick={() =>
                      dispatch({
                        type: "CAMBIAR_ESTADO_TAREA",
                        tareaId: tarea.id,
                        estado: siguienteEstado[tarea.estado],
                      })
                    }
                    className="shrink-0 mt-0.5"
                  >
                    {iconoEstado[tarea.estado]}
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold text-[#0F2A4A] leading-snug ${tarea.estado === "completada" ? "line-through" : ""}`}>
                      {tarea.titulo}
                    </p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={11} /> {tarea.hora}
                      </span>
                      <button
                        onClick={() => onIrACama(tarea.camaId)}
                        className="flex items-center gap-1 text-xs text-[#1FA39A] font-medium"
                      >
                        <BedDouble size={11} /> Cama {tarea.camaId}
                        {cama && <span className="text-gray-400 font-normal">— {cama.paciente.split(" ")[0]}</span>}
                      </button>
                      <span className={`text-[10px] font-bold border rounded-full px-2 py-0.5 ${prioridadColor[tarea.prioridad]}`}>
                        {tarea.prioridad}
                      </span>
                    </div>
                  </div>

                  {tarea.estado === "en_progreso" && (
                    <span className="text-[10px] font-bold text-amber-500 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5 shrink-0">
                      En curso
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Alertas activas resumen */}
      {alertasActivas > 0 && (
        <div className="px-4 mt-4">
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3">
            <Bell size={18} className="text-red-500 shrink-0" />
            <p className="text-red-600 text-sm font-semibold">
              {alertasActivas} alerta{alertasActivas > 1 ? "s" : ""} activa{alertasActivas > 1 ? "s" : ""} en tus camas
            </p>
          </div>
        </div>
      )}

      {mostrarEntrega && (
        <EntregaTurno
          onClose={() => setMostrarEntrega(false)}
          onConfirmar={() => setMostrarEntrega(false)}
        />
      )}
    </div>
  );
}
