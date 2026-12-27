import { FiArrowRight, FiShoppingBag, FiUserPlus } from "react-icons/fi";
import PersonaCard from "./PersonaCard";

export default function TablaPedidos({
  personas,
  peopleCount,
  modoReparto,
  onAdd,
  onEdit,
  onDelete,
  onUpdatePayment,
}) {
  if (personas.length === 0) {
    return (
      <div className="flex min-h-[360px] flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-stone-200 bg-white/50 px-6 py-14 text-center dark:border-white/10 dark:bg-white/[0.02]">
        <div className="relative mb-6">
          <div className="flex h-20 w-20 rotate-3 items-center justify-center rounded-[26px] bg-brand-100 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
            <FiShoppingBag size={32} />
          </div>
          <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-xl border-4 border-cream bg-amber-400 text-amber-950 dark:border-[#0d1512]">
            <FiUserPlus size={14} />
          </span>
        </div>
        <h3 className="font-display text-2xl font-extrabold tracking-tight text-stone-800 dark:text-white">
          La mesa está vacía
        </h3>
        <p className="mt-3 max-w-sm text-sm leading-6 text-stone-500 dark:text-stone-400">
          Añade a la primera persona, apunta sus productos y verás su parte calculada al momento.
        </p>
        <button type="button" className="btn-primary mt-7" onClick={onAdd}>
          Añadir primera persona
          <FiArrowRight size={17} />
        </button>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-2">
      {personas.map((persona, index) => (
        <PersonaCard
          key={persona.id}
          persona={persona}
          index={index}
          peopleCount={peopleCount}
          modoReparto={modoReparto}
          onEdit={() => onEdit(persona.id)}
          onDelete={() => onDelete(persona.id)}
          onUpdatePayment={(value) => onUpdatePayment(persona.id, value)}
        />
      ))}
    </div>
  );
}
