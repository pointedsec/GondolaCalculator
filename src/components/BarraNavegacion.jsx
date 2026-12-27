import { FiGithub, FiLock, FiMoon, FiSun } from "react-icons/fi";

export default function BarraNavegacion({ darkMode, onToggleDarkMode }) {
  return (
    <nav className="relative z-20 mx-auto flex h-[82px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12" aria-label="Navegación principal">
      <a href="#" className="group flex items-center gap-3" aria-label="Góndola, volver al inicio">
        <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-[14px] bg-white shadow-lg transition group-hover:-rotate-3">
          <img src="/logo_gondola.png" alt="" className="h-10 w-10 object-contain" />
        </span>
        <span>
          <span className="block font-display text-[17px] font-extrabold tracking-[0.12em] text-white">GÓNDOLA</span>
          <span className="block text-[11px] font-medium tracking-wide text-white/50">La calculadora del grupo</span>
        </span>
      </a>

      <div className="flex items-center gap-2 sm:gap-3">
        <span className="mr-1 hidden items-center gap-2 text-xs font-medium text-white/50 md:flex">
          <FiLock size={13} />
          Tus datos solo se guardan aquí
        </span>
        <button
          type="button"
          onClick={onToggleDarkMode}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white/70 transition hover:bg-white/[0.12] hover:text-white focus:outline-none focus:ring-4 focus:ring-white/10"
          aria-label={darkMode ? "Activar modo claro" : "Activar modo oscuro"}
          title={darkMode ? "Modo claro" : "Modo oscuro"}
        >
          {darkMode ? <FiSun size={18} /> : <FiMoon size={18} />}
        </button>
        <a
          href="https://github.com/pointedsec/GondolaCalculator"
          target="_blank"
          rel="noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-white/70 transition hover:bg-white/[0.12] hover:text-white focus:outline-none focus:ring-4 focus:ring-white/10"
          aria-label="Ver proyecto en GitHub"
          title="Ver en GitHub"
        >
          <FiGithub size={18} />
        </a>
      </div>
    </nav>
  );
}
