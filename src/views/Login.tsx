import { useState } from "react";
import { Activity, Eye, EyeOff, LogIn } from "lucide-react";

interface Props {
  onLogin: () => void;
}

export function Login({ onLogin }: Props) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [verPass, setVerPass] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");

  const puedeIngresar = usuario.trim().length > 0 && password.trim().length > 0;

  function ingresar() {
    if (!puedeIngresar) return;
    setCargando(true);
    setError("");
    setTimeout(() => {
      setCargando(false);
      onLogin();
    }, 800);
  }

  function entrarComoDemo() {
    setUsuario("ydíaz@medassist.pe");
    setPassword("demo1234");
    setCargando(true);
    setTimeout(() => {
      setCargando(false);
      onLogin();
    }, 600);
  }

  return (
    <div
      className="min-h-dvh flex flex-col items-center justify-center px-5"
      style={{ background: "linear-gradient(160deg, #0F2A4A 0%, #1FA39A 60%, #2563EB 100%)" }}
    >
      {/* Logo */}
      <div className="text-center mb-10">
        <div className="bg-white/20 backdrop-blur-sm rounded-3xl p-5 inline-block mb-4 shadow-2xl">
          <Activity size={48} className="text-white" />
        </div>
        <h1 className="text-white text-4xl font-bold tracking-tight">Med Assist</h1>
        <p className="text-white/70 text-base mt-1">Enfermería • Cuidado • Confianza</p>
        <p className="text-white/50 text-sm mt-3 font-medium tracking-wide uppercase">Acceso institucional</p>
      </div>

      {/* Formulario */}
      <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
        <div className="space-y-4 mb-6">
          <div>
            <label className="text-white/70 text-xs font-semibold uppercase tracking-wide block mb-1.5">
              Usuario / Correo institucional
            </label>
            <input
              type="text"
              value={usuario}
              onChange={(e) => { setUsuario(e.target.value); setError(""); }}
              onKeyDown={(e) => e.key === "Enter" && ingresar()}
              placeholder="usuario@hospital.pe"
              className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/40 text-sm"
            />
          </div>
          <div>
            <label className="text-white/70 text-xs font-semibold uppercase tracking-wide block mb-1.5">
              Contraseña
            </label>
            <div className="relative">
              <input
                type={verPass ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(""); }}
                onKeyDown={(e) => e.key === "Enter" && ingresar()}
                placeholder="••••••••"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 pr-12 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-white/40 text-sm"
              />
              <button
                onClick={() => setVerPass(!verPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white transition-colors"
              >
                {verPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          {error && <p className="text-red-300 text-xs font-medium">{error}</p>}
        </div>

        <button
          onClick={ingresar}
          disabled={!puedeIngresar || cargando}
          className="w-full flex items-center justify-center gap-2 bg-white text-[#1FA39A] font-bold py-3.5 rounded-xl text-sm disabled:opacity-40 transition-all hover:shadow-lg mb-3"
        >
          {cargando ? (
            <span className="flex gap-1">
              {[0, 1, 2].map((i) => (
                <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#1FA39A] animate-bounce"
                  style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </span>
          ) : (
            <><LogIn size={16} /> Ingresar</>
          )}
        </button>

        <button
          onClick={entrarComoDemo}
          disabled={cargando}
          className="w-full text-white/70 hover:text-white text-sm font-medium py-2 transition-colors border border-white/20 rounded-xl hover:border-white/40"
        >
          Entrar como demo
        </button>
      </div>

      <p className="text-white/30 text-xs mt-8 text-center max-w-xs leading-relaxed">
        Solo para demostración. No introduzca credenciales reales.
        <br />No es un dispositivo médico.
      </p>
    </div>
  );
}
