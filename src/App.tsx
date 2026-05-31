import { useState } from "react";
import { AppProvider } from "./context/AppContext";
import { Header } from "./components/Header";
import { NavBar } from "./components/NavBar";
import { Login } from "./views/Login";
import { PanelCamas } from "./views/PanelCamas";
import { FichaPaciente } from "./views/FichaPaciente";
import { Calculadora } from "./views/Calculadora";
import { CentroAlertas } from "./views/CentroAlertas";
import { RegistroActividad } from "./views/RegistroActividad";
import { PerfilEnfermero } from "./views/PerfilEnfermero";
import { Proximamente } from "./views/Proximamente";
import { Sparkles } from "lucide-react";
import "./index.css";

type Tab = "camas" | "calculadora" | "alertas" | "registro" | "perfil";

function AppContent() {
  const [logueado, setLogueado] = useState(false);
  const [tab, setTab] = useState<Tab>("camas");
  const [camaSeleccionada, setCamaSeleccionada] = useState<string | null>(null);
  const [mostrarProximamente, setMostrarProximamente] = useState(false);

  if (!logueado) {
    return <Login onLogin={() => setLogueado(true)} />;
  }

  function irACama(id: string) {
    setTab("camas");
    setCamaSeleccionada(id);
  }

  function renderContenido() {
    if (tab === "camas") {
      if (camaSeleccionada) {
        return <FichaPaciente camaId={camaSeleccionada} onBack={() => setCamaSeleccionada(null)} />;
      }
      return <PanelCamas onSelectCama={(id) => setCamaSeleccionada(id)} />;
    }
    if (tab === "calculadora") return <Calculadora />;
    if (tab === "alertas") return <CentroAlertas />;
    if (tab === "registro") return <RegistroActividad />;
    if (tab === "perfil") return <PerfilEnfermero onIrACama={irACama} />;
    return null;
  }

  return (
    <div className="flex flex-col min-h-dvh bg-[#F7FAFC]">
      <Header />

      <button
        onClick={() => setMostrarProximamente(true)}
        className="fixed top-3 right-[140px] z-50 bg-white/90 backdrop-blur-sm border border-white/50 shadow-md text-[#1FA39A] rounded-full px-3 py-1 text-xs font-bold flex items-center gap-1 hover:bg-white transition-colors"
      >
        <Sparkles size={13} /> Próximamente
      </button>

      <main className="flex-1 mt-14 mb-16 overflow-y-auto">
        {renderContenido()}
      </main>

      <NavBar
        activeTab={tab}
        onChange={(t) => {
          setTab(t);
          setCamaSeleccionada(null);
        }}
      />

      {mostrarProximamente && (
        <Proximamente onClose={() => setMostrarProximamente(false)} />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
