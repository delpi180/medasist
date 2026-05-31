export type Estado = "estable" | "atencion" | "critico";

export interface Medicamento {
  id: string;
  nombre: string;
  dosis: string;
  hora: string;
  administrado: boolean;
  grupoAlergeno?: string;
}

export interface SignosVitales {
  fc: number;
  pas: number;
  pad: number;
  temp: number;
  spo2: number;
}

export interface Infusion {
  activa: boolean;
  pausada: boolean;
  medicamento: string;
  volumenTotalMl: number;
  factorGoteo: number;
  ritmoGttMin: number;
  inicio: number;           // timestamp ms cuando arrancó el run actual
  tiempoAcumuladoMs: number; // ms ya transcurridos antes del último start
}

export interface Cama {
  id: string;
  paciente: string;
  edad: number;
  diagnostico: string;
  alergias: string[];
  estado: Estado;
  vitales: SignosVitales;
  medicamentos: Medicamento[];
  infusion?: Infusion;
}

export interface EntradaRegistro {
  id: string;
  timestamp: Date;
  descripcion: string;
  camaId: string;
  tipo: "medicacion" | "alerta" | "override" | "voz" | "manual" | "nota";
}

export interface Alerta {
  id: string;
  camaId: string;
  tipo: "medicacion_pendiente" | "fin_infusion" | "alergia";
  severidad: "alta" | "media" | "baja";
  mensaje: string;
  reconocida: boolean;
  timestamp: Date;
}

export type EstadoTarea = "pendiente" | "en_progreso" | "completada";
export type PrioridadTarea = "alta" | "media" | "baja";

export interface Tarea {
  id: string;
  titulo: string;
  camaId: string;
  hora: string;
  estado: EstadoTarea;
  prioridad: PrioridadTarea;
  origen?: "medicacion" | "vitales" | "infusion" | "manual";
  medId?: string;
}

export interface Enfermero {
  id: string;
  nombre: string;
  rol: string;
  turno: string;
  sala: string;
  avatarColor: string;
  camasAsignadas: string[];
}
