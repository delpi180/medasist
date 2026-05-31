import type { FichaFarmacologica } from "../types";

export const catalogoFarmacos: FichaFarmacologica[] = [
  {
    nombre: "Penicilina G",
    grupoAlergeno: "penicilina",
    dosisHabitual: "1–4 millones UI IV cada 4–6 h (ajustar según infección)",
    via: "Intravenosa / Intramuscular",
    contraindicaciones: [
      "Alergia conocida a penicilinas o betalactámicos",
      "Hipersensibilidad a cefalosporinas (precaución por reacción cruzada)",
    ],
    precauciones: [
      "Ajustar dosis en insuficiencia renal grave",
      "Riesgo de convulsiones con dosis muy altas",
      "Monitorizar electrolitos (Penicilina G sódica aporta Na+)",
    ],
    efectosAdversos: [
      "Reacciones de hipersensibilidad (urticaria, angioedema, anafilaxia)",
      "Diarrea, náuseas",
      "Flebitis en administración IV",
      "Nefritis intersticial (raro)",
    ],
  },
  {
    nombre: "Ibuprofeno",
    grupoAlergeno: "aine",
    dosisHabitual: "200–800 mg VO cada 6–8 h (máx. 3 200 mg/día)",
    via: "Oral / Intravenosa",
    contraindicaciones: [
      "Alergia a AINEs o aspirina (síndrome de Samter)",
      "Úlcera péptica activa o hemorragia GI",
      "Insuficiencia renal o hepática grave",
      "Tercer trimestre del embarazo",
    ],
    precauciones: [
      "Administrar con alimentos para reducir irritación gástrica",
      "Monitorizar función renal en pacientes de riesgo",
      "Evitar combinación con anticoagulantes orales",
    ],
    efectosAdversos: [
      "Dolor epigástrico, náuseas, diarrea",
      "Retención de líquidos, hipertensión",
      "Elevación de transaminasas (raro)",
      "Riesgo cardiovascular aumentado con uso prolongado",
    ],
  },
  {
    nombre: "Ketorolaco",
    grupoAlergeno: "aine",
    dosisHabitual: "15–30 mg IV/IM cada 6 h (máx. 5 días)",
    via: "Intravenosa / Intramuscular",
    contraindicaciones: [
      "Alergia a AINEs",
      "Insuficiencia renal moderada-grave",
      "Riesgo alto de sangrado GI",
      "Coagulopatía activa",
    ],
    precauciones: [
      "No exceder 5 días de tratamiento",
      "Uso con cautela en adultos mayores",
      "Evitar en pacientes con antecedentes de úlcera péptica",
    ],
    efectosAdversos: [
      "Dolor en sitio de inyección",
      "Náuseas, dispepsia",
      "Elevación de creatinina",
      "Hemorragia GI (raro con uso corto)",
    ],
  },
  {
    nombre: "Paracetamol",
    dosisHabitual: "500–1 000 mg VO/IV cada 6–8 h (máx. 4 g/día)",
    via: "Oral / Intravenosa",
    contraindicaciones: [
      "Insuficiencia hepática grave",
      "Hipersensibilidad conocida al paracetamol",
    ],
    precauciones: [
      "No superar 4 g/día (2 g/día en hepatópatas o alcohólicos)",
      "Ajustar dosis en peso < 50 kg",
      "Vigilar en pacientes con depleción de glutatión",
    ],
    efectosAdversos: [
      "Hepatotoxicidad en sobredosis",
      "Reacciones cutáneas alérgicas (raro)",
      "Bien tolerado a dosis terapéuticas",
    ],
  },
  {
    nombre: "Cloruro de sodio 0.9%",
    dosisHabitual: "500–1 000 ml IV según indicación clínica",
    via: "Intravenosa",
    contraindicaciones: [
      "Hipernatremia",
      "Acidosis hiperclorémica",
      "Retención de líquidos severa (insuficiencia cardíaca descompensada)",
    ],
    precauciones: [
      "Vigilar balance hídrico y electrolitos en infusiones prolongadas",
      "Ajustar volumen en pacientes con insuficiencia renal o cardíaca",
    ],
    efectosAdversos: [
      "Hipernatremia con infusión excesiva",
      "Edema periférico",
      "Acidosis hiperclorémica con grandes volúmenes",
    ],
  },
  {
    nombre: "Heparina sódica",
    dosisHabitual: "5 000 UI SC cada 8–12 h (profilaxis) / Bolo IV + infusión continua (terapéutico)",
    via: "Subcutánea / Intravenosa",
    contraindicaciones: [
      "Trombocitopenia inducida por heparina (TIH)",
      "Sangrado activo no controlado",
      "Hipersensibilidad a heparina",
    ],
    precauciones: [
      "Monitorizar TTPa en infusión terapéutica",
      "Riesgo de TIH: controlar plaquetas cada 2–3 días",
      "Evitar inyecciones IM (riesgo de hematoma)",
    ],
    efectosAdversos: [
      "Hemorragia (principal riesgo)",
      "Trombocitopenia inducida por heparina (TIH)",
      "Osteoporosis con uso prolongado",
      "Hematoma en sitio de inyección SC",
    ],
  },
  {
    nombre: "Omeprazol",
    dosisHabitual: "20–40 mg VO/IV cada 12–24 h",
    via: "Oral / Intravenosa",
    contraindicaciones: [
      "Hipersensibilidad a inhibidores de la bomba de protones",
      "Uso concomitante con rilpivirina o nelfinavir",
    ],
    precauciones: [
      "Reducir dosis en insuficiencia hepática grave",
      "Uso prolongado asociado a déficit de magnesio y vitamina B12",
      "Puede reducir absorción de medicamentos pH-dependientes",
    ],
    efectosAdversos: [
      "Cefalea, náuseas, diarrea",
      "Hipomagnesemia con uso prolongado",
      "Fractura de cadera (uso prolongado, adultos mayores)",
      "Nefritis intersticial (raro)",
    ],
  },
  {
    nombre: "Azitromicina",
    dosisHabitual: "500 mg IV/VO c/24 h (3–5 días según indicación)",
    via: "Oral / Intravenosa",
    contraindicaciones: [
      "Hipersensibilidad a macrólidos",
      "QT prolongado conocido o uso de medicamentos que prolongan QT",
    ],
    precauciones: [
      "Monitorizar ECG en pacientes con arritmias",
      "Ajustar en insuficiencia hepática grave",
      "Interacciones con anticoagulantes (puede potenciar warfarina)",
    ],
    efectosAdversos: [
      "Náuseas, diarrea, dolor abdominal",
      "Prolongación del intervalo QT",
      "Hepatotoxicidad (raro)",
      "Reacciones alérgicas cutáneas",
    ],
  },
];

export function buscarFicha(nombre: string): FichaFarmacologica | undefined {
  const n = nombre.toLowerCase();
  return catalogoFarmacos.find(
    (f) =>
      n.includes(f.nombre.toLowerCase()) ||
      f.nombre.toLowerCase().includes(n.split(" ")[0].toLowerCase())
  );
}
