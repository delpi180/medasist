import { LayoutGrid, Calculator, Bell, ClipboardList, User } from "lucide-react";
import { useApp } from "../context/AppContext";

type Tab = "camas" | "calculadora" | "alertas" | "registro" | "perfil";

interface Props {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

export function NavBar({ activeTab, onChange }: Props) {
  const { state } = useApp();
  const alertasPendientes = state.alertas.filter((a) => !a.reconocida).length;

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "camas",       label: "Camas",      icon: <LayoutGrid size={20} /> },
    { key: "calculadora", label: "Calculadora", icon: <Calculator size={20} /> },
    { key: "alertas",     label: "Alertas",     icon: <Bell size={20} /> },
    { key: "registro",    label: "Registro",    icon: <ClipboardList size={20} /> },
    { key: "perfil",      label: "Perfil",      icon: <User size={20} /> },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 shadow-lg">
      <div className="flex">
        {tabs.map(({ key, label, icon }) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors relative ${
                active ? "text-[#1FA39A]" : "text-gray-400"
              }`}
            >
              <div className="relative">
                {icon}
                {key === "alertas" && alertasPendientes > 0 && (
                  <span className="absolute -top-1.5 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full min-w-[16px] h-4 flex items-center justify-center px-1">
                    {alertasPendientes}
                  </span>
                )}
              </div>
              <span className={`text-[9px] font-medium ${active ? "text-[#1FA39A]" : "text-gray-400"}`}>
                {label}
              </span>
              {active && (
                <div className="absolute bottom-0 inset-x-3 h-0.5 rounded-full bg-[#1FA39A]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
