import type { Cama, Tarea, Enfermero, Infusion, RegistroVital } from "../types";

const INICIO_DEMO = Date.now();

// infusionDemo: ~2 min restantes a x1, ~12 s a x10
// avisoAnticipadoMin=3 → la alerta anticipada se dispara casi inmediatamente a x10
const infusionDemo: Infusion = {
  activa: true, pausada: false,
  medicamento: "Suero fisiológico 0.9%",
  volumenTotalMl: 100, factorGoteo: 20, ritmoGttMin: 60,
  inicio: INICIO_DEMO,
  tiempoAcumuladoMs: 1800 * 1000, // 30 min → restan ~3.3 min
  avisoAnticipadoMin: 3,
  avisoAnticipadoEmitido: false,
};

function inf(medicamento: string, volumen: number, factor: number, ritmo: number, transcurridoMin = 0): Infusion {
  return {
    activa: true, pausada: false, medicamento,
    volumenTotalMl: volumen, factorGoteo: factor, ritmoGttMin: ritmo,
    inicio: Date.now(),
    tiempoAcumuladoMs: transcurridoMin * 60 * 1000,
    avisoAnticipadoMin: 10,
    avisoAnticipadoEmitido: false,
  };
}

// 3 horas atrás, 2 horas atrás, 1 hora atrás, ahora
function hace(h: number, min = 0): number {
  return Date.now() - (h * 3600 + min * 60) * 1000;
}

function historial(registros: RegistroVital[]): RegistroVital[] { return registros; }

export const camasIniciales: Cama[] = [
  {
    id: "12",
    paciente: "Carlos Mendoza López",
    edad: 54,
    diagnostico: "Neumonía bacteriana",
    alergias: ["penicilina"],
    estado: "critico",
    vitales: { fc: 102, pas: 145, pad: 92, temp: 38.9, spo2: 91 },
    historialVitales: historial([
      { timestamp: hace(4), fc: 118, pas: 160, pad: 100, temp: 39.5, spo2: 88 },
      { timestamp: hace(3), fc: 112, pas: 155, pad: 98, temp: 39.2, spo2: 89 },
      { timestamp: hace(2), fc: 108, pas: 150, pad: 95, temp: 39.0, spo2: 90 },
      { timestamp: hace(1), fc: 105, pas: 148, pad: 94, temp: 38.9, spo2: 90 },
      { timestamp: hace(0), fc: 102, pas: 145, pad: 92, temp: 38.9, spo2: 91 },
    ]),
    infusion: inf("Cloruro de sodio 0.9%", 500, 20, 30, 10),
    medicamentos: [
      { id: "m1", nombre: "Penicilina G", dosis: "1g IV c/8h", hora: "08:00", administrado: false, grupoAlergeno: "penicilina" },
      { id: "m2", nombre: "Paracetamol", dosis: "500mg VO c/6h", hora: "10:00", administrado: false },
      { id: "m3", nombre: "Azitromicina", dosis: "500mg IV c/24h", hora: "14:00", administrado: true },
    ],
  },
  {
    id: "5",
    paciente: "María Torres Quispe",
    edad: 67,
    diagnostico: "Insuficiencia cardíaca",
    alergias: ["sulfonamida"],
    estado: "atencion",
    vitales: { fc: 88, pas: 158, pad: 96, temp: 36.8, spo2: 94 },
    historialVitales: historial([
      { timestamp: hace(3), fc: 96, pas: 172, pad: 104, temp: 37.1, spo2: 91 },
      { timestamp: hace(2), fc: 92, pas: 165, pad: 100, temp: 37.0, spo2: 92 },
      { timestamp: hace(1), fc: 90, pas: 162, pad: 98, temp: 36.9, spo2: 93 },
      { timestamp: hace(0), fc: 88, pas: 158, pad: 96, temp: 36.8, spo2: 94 },
    ]),
    infusion: inf("Furosemida 20mg en SSF", 100, 20, 20, 5),
    medicamentos: [
      { id: "m4", nombre: "Furosemida", dosis: "40mg IV c/12h", hora: "09:00", administrado: true },
      { id: "m5", nombre: "Enalapril", dosis: "10mg VO c/12h", hora: "08:00", administrado: false },
    ],
  },
  {
    id: "3",
    paciente: "Jorge Huanca Flores",
    edad: 42,
    diagnostico: "Apendicitis post-op",
    alergias: [],
    estado: "estable",
    vitales: { fc: 78, pas: 118, pad: 76, temp: 36.5, spo2: 98 },
    historialVitales: historial([
      { timestamp: hace(5), fc: 95, pas: 130, pad: 85, temp: 37.8, spo2: 96 },
      { timestamp: hace(3), fc: 85, pas: 124, pad: 80, temp: 37.2, spo2: 97 },
      { timestamp: hace(1), fc: 80, pas: 120, pad: 78, temp: 36.8, spo2: 97 },
      { timestamp: hace(0), fc: 78, pas: 118, pad: 76, temp: 36.5, spo2: 98 },
    ]),
    medicamentos: [
      { id: "m6", nombre: "Metronidazol", dosis: "500mg IV c/8h", hora: "10:00", administrado: true },
      { id: "m7", nombre: "Ketorolaco", dosis: "30mg IV c/6h", hora: "12:00", administrado: false },
    ],
  },
  {
    id: "8",
    paciente: "Ana Lucía Vargas",
    edad: 31,
    diagnostico: "Diabetes mellitus tipo 1",
    alergias: ["aine"],
    estado: "estable",
    vitales: { fc: 72, pas: 110, pad: 70, temp: 36.7, spo2: 99 },
    historialVitales: historial([
      { timestamp: hace(4), fc: 80, pas: 118, pad: 76, temp: 37.0, spo2: 98 },
      { timestamp: hace(2), fc: 76, pas: 114, pad: 72, temp: 36.8, spo2: 99 },
      { timestamp: hace(1), fc: 74, pas: 112, pad: 71, temp: 36.7, spo2: 99 },
      { timestamp: hace(0), fc: 72, pas: 110, pad: 70, temp: 36.7, spo2: 99 },
    ]),
    infusion: inf("Solución glucosada 5%", 500, 20, 25, 20),
    medicamentos: [
      { id: "m8", nombre: "Insulina regular", dosis: "10 UI SC c/8h", hora: "07:00", administrado: true },
      { id: "m9", nombre: "Metformina", dosis: "850mg VO c/8h", hora: "13:00", administrado: false },
    ],
  },
  {
    id: "15",
    paciente: "Roberto Chávez Ramos",
    edad: 71,
    diagnostico: "ACV isquémico",
    alergias: [],
    estado: "critico",
    vitales: { fc: 95, pas: 180, pad: 105, temp: 37.2, spo2: 93 },
    historialVitales: historial([
      { timestamp: hace(4), fc: 102, pas: 195, pad: 115, temp: 37.5, spo2: 91 },
      { timestamp: hace(3), fc: 100, pas: 190, pad: 112, temp: 37.4, spo2: 92 },
      { timestamp: hace(2), fc: 98, pas: 185, pad: 108, temp: 37.3, spo2: 92 },
      { timestamp: hace(1), fc: 96, pas: 182, pad: 106, temp: 37.2, spo2: 93 },
      { timestamp: hace(0), fc: 95, pas: 180, pad: 105, temp: 37.2, spo2: 93 },
    ]),
    medicamentos: [
      { id: "m10", nombre: "Ácido acetilsalicílico", dosis: "100mg VO c/24h", hora: "08:00", administrado: false },
      { id: "m11", nombre: "Atorvastatina", dosis: "40mg VO c/24h", hora: "21:00", administrado: false },
    ],
  },
  {
    id: "7",
    paciente: "Lucía Fernández Pino",
    edad: 25,
    diagnostico: "Gastroenteritis aguda",
    alergias: [],
    estado: "atencion",
    vitales: { fc: 90, pas: 108, pad: 68, temp: 37.8, spo2: 97 },
    historialVitales: historial([
      { timestamp: hace(3), fc: 105, pas: 118, pad: 76, temp: 38.5, spo2: 95 },
      { timestamp: hace(2), fc: 98, pas: 114, pad: 72, temp: 38.2, spo2: 96 },
      { timestamp: hace(1), fc: 94, pas: 110, pad: 70, temp: 38.0, spo2: 96 },
      { timestamp: hace(0), fc: 90, pas: 108, pad: 68, temp: 37.8, spo2: 97 },
    ]),
    infusion: infusionDemo,
    medicamentos: [
      { id: "m12", nombre: "Ondansetrón", dosis: "4mg IV c/8h", hora: "09:00", administrado: true },
      { id: "m13", nombre: "Metoclopramida", dosis: "10mg IV c/8h", hora: "11:00", administrado: false },
    ],
  },
  {
    id: "2",
    paciente: "Pedro Salas Guerrero",
    edad: 58,
    diagnostico: "Fractura de cadera",
    alergias: ["penicilina", "aine"],
    estado: "estable",
    vitales: { fc: 76, pas: 125, pad: 80, temp: 36.6, spo2: 98 },
    historialVitales: historial([
      { timestamp: hace(4), fc: 82, pas: 132, pad: 86, temp: 37.0, spo2: 97 },
      { timestamp: hace(2), fc: 78, pas: 128, pad: 82, temp: 36.8, spo2: 98 },
      { timestamp: hace(0), fc: 76, pas: 125, pad: 80, temp: 36.6, spo2: 98 },
    ]),
    medicamentos: [
      { id: "m14", nombre: "Tramadol", dosis: "100mg IV c/8h", hora: "10:00", administrado: true },
      { id: "m15", nombre: "Enoxaparina", dosis: "40mg SC c/24h", hora: "20:00", administrado: false },
    ],
  },
  {
    id: "9",
    paciente: "Elena Castro Díaz",
    edad: 48,
    diagnostico: "Pancreatitis aguda",
    alergias: [],
    estado: "atencion",
    vitales: { fc: 98, pas: 130, pad: 85, temp: 38.1, spo2: 96 },
    historialVitales: historial([
      { timestamp: hace(3), fc: 108, pas: 138, pad: 90, temp: 38.6, spo2: 94 },
      { timestamp: hace(2), fc: 104, pas: 135, pad: 88, temp: 38.4, spo2: 95 },
      { timestamp: hace(1), fc: 100, pas: 132, pad: 86, temp: 38.2, spo2: 95 },
      { timestamp: hace(0), fc: 98, pas: 130, pad: 85, temp: 38.1, spo2: 96 },
    ]),
    infusion: inf("Lactato de Ringer", 1000, 20, 40, 60),
    medicamentos: [
      { id: "m16", nombre: "Omeprazol", dosis: "40mg IV c/12h", hora: "08:00", administrado: true },
      { id: "m17", nombre: "Morfina", dosis: "5mg IV PRN", hora: "13:00", administrado: false },
    ],
  },
];

export const enfermeroActual: Enfermero = {
  id: "e1",
  nombre: "Lic. Yazmín Díaz",
  rol: "Enfermera",
  turno: "Mañana (07:00–19:00)",
  sala: "Sala de Hospitalización",
  avatarColor: "#1FA39A",
  camasAsignadas: ["12", "5", "3", "8"],
};

export const enfermerosCompañeros: Enfermero[] = [
  {
    id: "e2",
    nombre: "Lic. Carlos Quispe",
    rol: "Enfermero",
    turno: "Tarde (19:00–07:00)",
    sala: "Sala de Hospitalización",
    avatarColor: "#2563EB",
    camasAsignadas: ["15", "7", "2", "9"],
  },
  {
    id: "e3",
    nombre: "Lic. María Flores",
    rol: "Enfermera Jefe",
    turno: "Tarde (19:00–07:00)",
    sala: "Sala de Hospitalización",
    avatarColor: "#7C3AED",
    camasAsignadas: [],
  },
];

export const tareasIniciales: Tarea[] = [
  { id: "t1", titulo: "Administrar Penicilina G", camaId: "12", hora: "08:00", estado: "pendiente", prioridad: "alta", origen: "medicacion", medId: "m1" },
  { id: "t2", titulo: "Administrar Paracetamol", camaId: "12", hora: "10:00", estado: "pendiente", prioridad: "media", origen: "medicacion", medId: "m2" },
  { id: "t3", titulo: "Controlar signos vitales", camaId: "12", hora: "08:30", estado: "completada", prioridad: "alta", origen: "vitales" },
  { id: "t4", titulo: "Administrar Enalapril", camaId: "5", hora: "08:00", estado: "pendiente", prioridad: "alta", origen: "medicacion", medId: "m5" },
  { id: "t5", titulo: "Verificar infusión IV", camaId: "5", hora: "09:30", estado: "completada", prioridad: "media", origen: "infusion" },
  { id: "t6", titulo: "Administrar Ketorolaco", camaId: "3", hora: "12:00", estado: "pendiente", prioridad: "media", origen: "medicacion", medId: "m7" },
  { id: "t7", titulo: "Cambio de vendaje post-op", camaId: "3", hora: "10:00", estado: "completada", prioridad: "alta", origen: "manual" },
  { id: "t8", titulo: "Administrar Metformina", camaId: "8", hora: "13:00", estado: "pendiente", prioridad: "media", origen: "medicacion", medId: "m9" },
  { id: "t9", titulo: "Control glucemia capilar", camaId: "8", hora: "11:00", estado: "en_progreso", prioridad: "alta", origen: "vitales" },
  { id: "t10", titulo: "Educación al paciente — dieta", camaId: "8", hora: "14:00", estado: "pendiente", prioridad: "baja", origen: "manual" },
];
