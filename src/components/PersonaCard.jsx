import {
  FiArrowDownLeft,
  FiArrowUpRight,
  FiCheck,
  FiCreditCard,
  FiEdit2,
  FiPackage,
  FiShoppingBag,
  FiTrash2,
} from "react-icons/fi";
import {
  formatCurrency,
  getInitials,
  parseAmount,
  parseQuantity,
} from "../helpers/orderCalculations";

const avatarColors = [
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
  "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
];

export default function PersonaCard({
  persona,
  index,
  peopleCount,
  modoReparto,
  onEdit,
  onDelete,
  onUpdatePayment,
}) {
  const isSettled = persona.debe === 0 && persona.cambio === 0;

  return (
    <article
      className="surface-card animate-fade-up overflow-hidden"
      style={{ animationDelay: `${Math.min(index * 45, 270)}ms` }}
      aria-label={`Pedido de ${persona.nombre}`}
    >
      <header className="flex items-center gap-3 border-b border-stone-100 px-5 py-4 dark:border-white/[0.07]">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${avatarColors[index % avatarColors.length]}`}>
          {getInitials(persona.nombre)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-base font-extrabold capitalize text-stone-800 dark:text-white">
            {persona.nombre}
          </h3>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-stone-400 dark:text-stone-500">
            <FiPackage size={12} />
            {persona.productos.length === 1 ? "1 línea de producto" : `${persona.productos.length} líneas de producto`}
          </p>
        </div>
        <button type="button" className="icon-button h-9 w-9" onClick={onEdit} aria-label={`Editar a ${persona.nombre}`} title="Editar persona y productos">
          <FiEdit2 size={15} />
        </button>
        <button
          type="button"
          className="icon-button h-9 w-9 hover:border-red-200 hover:bg-red-50 hover:text-red-600 dark:hover:border-red-500/20 dark:hover:bg-red-500/10 dark:hover:text-red-400"
          onClick={onDelete}
          aria-label={`Eliminar a ${persona.nombre}`}
          title="Eliminar persona"
        >
          <FiTrash2 size={15} />
        </button>
      </header>

      <div className="p-5">
        {persona.productos.length === 0 ? (
          <div className="mb-5 flex items-center gap-3 rounded-2xl bg-stone-50 px-4 py-4 text-sm text-stone-400 dark:bg-white/[0.03] dark:text-stone-500">
            <FiShoppingBag size={18} />
            Sin productos individuales
          </div>
        ) : (
          <ul className="mb-5 space-y-3">
            {persona.productos.map((product) => {
              const quantity = parseQuantity(product.cantidad);
              const lineTotal = parseAmount(product.precio) * quantity;
              return (
                <li key={product.id} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 min-w-8 rounded-lg bg-stone-100 px-2 py-1 text-center text-[11px] font-bold text-stone-500 dark:bg-white/[0.06] dark:text-stone-400">
                    {quantity}×
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="break-words font-semibold leading-5 text-stone-700 dark:text-stone-200">{product.nombre}</p>
                    <p className="mt-0.5 text-xs text-stone-400 dark:text-stone-500">
                      {formatCurrency(parseAmount(product.precio))} / unidad
                    </p>
                  </div>
                  <span className="pt-0.5 text-sm font-bold tabular-nums text-stone-700 dark:text-stone-200">
                    {formatCurrency(lineTotal)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="rounded-2xl bg-stone-50 p-4 dark:bg-white/[0.035]">
          <div className="space-y-2 text-xs text-stone-500 dark:text-stone-400">
            <div className="flex items-center justify-between gap-3">
              <span>Subtotal de productos</span>
              <span className="font-semibold tabular-nums text-stone-700 dark:text-stone-300">{formatCurrency(persona.subtotal)}</span>
            </div>
            {modoReparto === "igualitario" ? (
              <div className="flex items-center justify-between gap-3">
                <span>Reparto entre {peopleCount}</span>
                <span className={`font-semibold tabular-nums ${persona.ajuste < 0 ? "text-red-500" : "text-brand-700 dark:text-brand-400"}`}>
                  {persona.ajuste > 0 ? "+" : persona.ajuste < 0 ? "−" : ""}{formatCurrency(Math.abs(persona.ajuste))}
                </span>
              </div>
            ) : (
              <>
                {persona.envio > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <span>Parte del envío</span>
                    <span className="font-semibold tabular-nums text-stone-700 dark:text-stone-300">+{formatCurrency(persona.envio)}</span>
                  </div>
                )}
                {persona.descuento > 0 && (
                  <div className="flex items-center justify-between gap-3">
                    <span>Descuento aplicado</span>
                    <span className="font-semibold tabular-nums text-brand-700 dark:text-brand-400">−{formatCurrency(persona.descuento)}</span>
                  </div>
                )}
              </>
            )}
          </div>
          <div className="mt-3 flex items-end justify-between gap-3 border-t border-stone-200/70 pt-3 dark:border-white/10">
            <span className="text-sm font-bold text-stone-700 dark:text-stone-200">Le toca pagar</span>
            <span className="font-display text-2xl font-extrabold tracking-tight tabular-nums text-stone-900 dark:text-white">
              {formatCurrency(persona.total)}
            </span>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor={`pago-${persona.id}`} className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.08em] text-stone-500 dark:text-stone-400">
              <FiCreditCard size={14} /> Dinero aportado
            </label>
            {!isSettled && (
              <button
                type="button"
                className="text-[11px] font-bold text-brand-700 transition hover:text-brand-800 dark:text-brand-400 dark:hover:text-brand-300"
                onClick={() => onUpdatePayment(persona.total.toFixed(2))}
              >
                Pone lo exacto
              </button>
            )}
          </div>
          <div className="relative">
            <input
              id={`pago-${persona.id}`}
              type="text"
              inputMode="decimal"
              className="input-control pr-10 text-base font-bold tabular-nums"
              value={persona.pago}
              onChange={(event) => onUpdatePayment(event.target.value)}
              placeholder="0,00"
              aria-label={`Dinero que aporta ${persona.nombre}`}
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-stone-400">€</span>
          </div>
        </div>

        <div className={`mt-4 flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-sm ${
          isSettled
            ? "bg-brand-50 text-brand-800 dark:bg-brand-500/10 dark:text-brand-300"
            : persona.debe > 0
              ? "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-300"
              : "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
        }`} aria-live="polite">
          <span className="flex items-center gap-2 font-semibold">
            {isSettled ? <FiCheck size={16} /> : persona.debe > 0 ? <FiArrowUpRight size={16} /> : <FiArrowDownLeft size={16} />}
            {isSettled ? "Cuenta saldada" : persona.debe > 0 ? "Todavía debe" : "Hay que devolverle"}
          </span>
          {!isSettled && <strong className="tabular-nums">{formatCurrency(persona.debe || persona.cambio)}</strong>}
        </div>
      </div>
    </article>
  );
}
