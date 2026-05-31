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

export interface RegistroVital extends SignosVitales {
  timestamp: number; // Date.now()
}

export interface Infusion {
  activa: boolean;
  pausada: boolean;
  medicamento: string;
  volumenTotalMl: number;
  factorGoteo: number;
  ritmoGttMin: number;
  inicio: number;
  tiempoAcumuladoMs: number;
  avisoAnticipadoMin: number;    // default 10
  avisoAnticipadoEmitido: boolean;
}

export interface Cama {
  id: string;
  paciente: string;
  edad: number;
  diagnostico: string;
  alergias: string[];
  estado: Estado;
  vitales: SignosVitales;
  historialVitales: RegistroVital[];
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
  tipo: "medicacion_pendiente" | "fin_infusion" | "alergia" | "infusion_anticipada";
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

export interface FichaFarmacologica {
  nombre: string;
  grupoAlergeno?: string;
  dosisHabitual: string;
  via: string;
  contraindicaciones: string[];
  precauciones: string[];
  efectosAdversos: string[];
}
