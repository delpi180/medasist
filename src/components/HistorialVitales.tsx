import { useState } from "react";
import { Plus, X, TrendingUp, Activity } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { useApp } from "../context/AppContext";
import type { RegistroVital } from "../types";

interface Props {
  camaId: string;
}

const PARAMETROS = [
  { key: "fc" as const, label: "FC", unidad: "lpm", color: "#DC2626", normalMin: 60, normalMax: 100 },
  { key: "pas" as const, label: "PAS", unidad: "mmHg", color: "#2563EB", normalMin: 90, normalMax: 139 },
  { key: "spo2" as const, label: "SpO₂", unidad: "%", color: "#16A34A", normalMin: 94, normalMax: 100 },
  { key: "temp" as const, label: "Temp", unidad: "°C", color: "#F59E0B", normalMin: 36, normalMax: 37.5 },
] as const;

type ParamKey = (typeof PARAMETROS)[number]["key"];

function formatHora(ts: number): string {
  return new Date(ts).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" });
}

export function HistorialVitales({ camaId }: Props) {
  const { state, dispatch } = useApp();
  const cama = state.camas.find((c) => c.id === camaId)!;
  const [mostrarForm, setMostrarForm] = useState(false);
  const [paramActivo, setParamActivo] = useState<ParamKey>("fc");
  const [form, setForm] = useState({ fc: "80", pas: "120", pad: "80", temp: "36.6", spo2: "98" });

  const historial = cama.historialVitales;
  const param = PARAMETROS.find((p) => p.key === paramActivo)!;

  const datos = historial.map((r) => ({
    hora: formatHora(r.timestamp),
    valor: r[param.key],
  }));

  function guardar() {
    const v: RegistroVital = {
      timestamp: Date.now(),
      fc: Number(form.fc),
      pas: Number(form.pas),
      pad: Number(form.pad),
      temp: Number(form.temp),
      spo2: Number(form.spo2),
    };
    if (Object.values(v).some((x, i) => i > 0 && (isNaN(x as number) || (x as number) <= 0))) return;
    dispatch({ type: "REGISTRAR_VITALES", camaId, vitales: v });
    setMostrarForm(false);
    setForm({ fc: "80", pas: "120", pad: "80", temp: "36.6", spo2: "98" });
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm p-4 mb-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <TrendingUp size={16} className="text-[#1FA39A]" />
          <span className="text-sm font-bold text-[#0F2A4A]">Tendencia de vitales</span>
        </div>
        <button
          onClick={() => setMostrarForm(!mostrarForm)}
          className="flex items-center gap-1 bg-[#1FA39A] text-white text-xs font-bold px-3 py-1.5 rounded-xl hover:bg-teal-700 transition-colors"
        >
          {mostrarForm ? <><X size={12} /> Cancelar</> : <><Plus size={12} /> Registrar control</>}
        </button>
      </div>

      {/* Formulario nuevo control */}
      {mostrarForm && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 mb-3">
          <p className="text-xs font-bold text-[#0F2A4A] mb-2">Nuevo control de signos vitales</p>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { k: "fc", label: "FC (lpm)" },
              { k: "pas", label: "PAS" },
              { k: "pad", label: "PAD" },
              { k: "temp", label: "Temp °C" },
              { k: "spo2", label: "SpO₂ %" },
            ].map(({ k, label }) => (
              <div key={k}>
                <p className="text-[10px] text-gray-500 mb-0.5">{label}</p>
                <input
                  type="number"
                  value={form[k as keyof typeof form]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                  className="w-full border border-gray-200 rounded-lg px-2 py-1.5 text-sm text-center font-bold focus:outline-none focus:ring-1 focus:ring-teal-400"
                />
              </div>
            ))}
          </div>
          <button
            onClick={guardar}
            className="w-full bg-[#1FA39A] text-white text-sm font-bold py-2.5 rounded-xl hover:bg-teal-700 transition-colors"
          >
            Guardar control
          </button>
        </div>
      )}

      {/* Selector de parámetro */}
      <div className="flex gap-1.5 mb-3 flex-wrap">
        {PARAMETROS.map((p) => (
          <button
            key={p.key}
            onClick={() => setParamActivo(p.key)}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold border-2 transition-all ${
              paramActivo === p.key ? "text-white" : "bg-white text-gray-500 border-gray-200"
            }`}
            style={paramActivo === p.key ? { background: p.color, borderColor: p.color } : {}}
          >
            {p.label}
          </button>
        ))}
      </div>

      {/* Gráfico */}
      {historial.length >= 2 ? (
        <div className="h-36">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={datos} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
              <XAxis dataKey="hora" tick={{ fontSize: 9, fill: "#9CA3AF" }} />
              <YAxis tick={{ fontSize: 9, fill: "#9CA3AF" }} domain={["auto", "auto"]} />
              <Tooltip
                contentStyle={{ fontSize: 11, borderRadius: 8, border: "none", boxShadow: "0 2px 8px rgba(0,0,0,0.15)" }}
                formatter={(v) => [`${v} ${param.unidad}`, param.label]}
                labelFormatter={(l) => `Hora: ${l}`}
              />
              <ReferenceLine y={param.normalMin} stroke="#16A34A" strokeDasharray="3 3" strokeOpacity={0.5} />
              <ReferenceLine y={param.normalMax} stroke="#16A34A" strokeDasharray="3 3" strokeOpacity={0.5} />
              <Line
                type="monotone" dataKey="valor"
                stroke={param.color} strokeWidth={2.5}
                dot={{ r: 3, fill: param.color, strokeWidth: 0 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="text-center py-6 text-gray-300">
          <Activity size={28} className="mx-auto mb-1" />
          <p className="text-xs">Registra al menos 2 controles para ver la tendencia</p>
        </div>
      )}

      {/* Tabla de historial */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-gray-400 border-b border-gray-100">
              <th className="text-left pb-1.5 font-semibold">Hora</th>
              <th className="text-center pb-1.5 font-semibold">FC</th>
              <th className="text-center pb-1.5 font-semibold">PA</th>
              <th className="text-center pb-1.5 font-semibold">Temp</th>
              <th className="text-center pb-1.5 font-semibold">SpO₂</th>
            </tr>
          </thead>
          <tbody>
            {[...historial].reverse().map((r, i) => (
              <tr key={i} className={`border-b border-gray-50 ${i === 0 ? "font-bold text-[#0F2A4A]" : "text-gray-500"}`}>
                <td className="py-1.5">{formatHora(r.timestamp)}</td>
                <td className="text-center py-1.5">{r.fc}</td>
                <td className="text-center py-1.5">{r.pas}/{r.pad}</td>
                <td className="text-center py-1.5">{r.temp}</td>
                <td className="text-center py-1.5">{r.spo2}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
