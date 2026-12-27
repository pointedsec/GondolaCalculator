import {
  FiAlertCircle,
  FiCheck,
  FiCheckCircle,
  FiCopy,
  FiDownload,
  FiDollarSign,
  FiInfo,
  FiLock,
  FiPieChart,
  FiTag,
  FiTruck,
  FiUsers,
} from "react-icons/fi";
import { formatCurrency, parseAmount } from "../helpers/orderCalculations";

export default function ResumenPedido({
  order,
  totals,
  onSettingChange,
  onCopy,
  onExport,
  copied,
}) {
  const isEmpty = order.personas.length === 0;
  const isSettled = !isEmpty && totals.pendiente === 0 && totals.cambio === 0;
  const discountIsCapped = parseAmount(order.descuento) > totals.subtotalProductos;

  return (
    <aside id="resumen" className="scroll-mt-6 lg:sticky lg:top-6">
      <div className="surface-card overflow-hidden">
        <div className="border-b border-stone-100 px-6 py-5 dark:border-white/[0.07]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="section-eyebrow">Resumen del pedido</p>
              <h2 className="mt-1 font-display text-xl font-extrabold tracking-tight text-stone-800 dark:text-white">La cuenta, en directo</h2>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400">
              <FiPieChart size={19} />
            </span>
          </div>
          <div className="mt-5 rounded-2xl bg-ink p-5 text-white dark:bg-black/20">
            <p className="text-xs font-medium text-white/50">Total final</p>
            <p className="mt-1 font-display text-[34px] font-extrabold tracking-[-0.04em] tabular-nums">{formatCurrency(totals.total)}</p>
            <div className="mt-3 flex items-center gap-2 text-xs text-brand-300">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
              </span>
              Actualizado con cada cambio
            </div>
          </div>
        </div>

        <div className="space-y-6 p-6">
          <div className="space-y-2.5 text-sm">
            <div className="flex items-center justify-between gap-4 text-stone-500 dark:text-stone-400">
              <span>Productos</span>
              <span className="font-semibold tabular-nums text-stone-700 dark:text-stone-200">{formatCurrency(totals.subtotalProductos)}</span>
            </div>
            {totals.envio > 0 && (
              <div className="flex items-center justify-between gap-4 text-stone-500 dark:text-stone-400">
                <span>Envío</span>
                <span className="font-semibold tabular-nums text-stone-700 dark:text-stone-200">+{formatCurrency(totals.envio)}</span>
              </div>
            )}
            {totals.descuento > 0 && (
              <div className="flex items-center justify-between gap-4 text-stone-500 dark:text-stone-400">
                <span>Descuento</span>
                <span className="font-semibold tabular-nums text-brand-700 dark:text-brand-400">−{formatCurrency(totals.descuento)}</span>
              </div>
            )}
          </div>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <FiUsers className="text-stone-400" size={16} />
              <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-stone-500 dark:text-stone-400">Modo de reparto</h3>
            </div>
            <div className="grid grid-cols-2 rounded-xl bg-stone-100 p-1 dark:bg-white/[0.05]">
              <button
                type="button"
                aria-pressed={order.modoReparto === "productos"}
                onClick={() => onSettingChange("modoReparto", "productos")}
                className={`rounded-lg px-2 py-2.5 text-xs font-bold transition ${order.modoReparto === "productos" ? "bg-white text-stone-800 shadow-sm dark:bg-white/10 dark:text-white" : "text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300"}`}
              >
                Cada uno lo suyo
              </button>
              <button
                type="button"
                aria-pressed={order.modoReparto === "igualitario"}
                onClick={() => onSettingChange("modoReparto", "igualitario")}
                className={`rounded-lg px-2 py-2.5 text-xs font-bold transition ${order.modoReparto === "igualitario" ? "bg-white text-stone-800 shadow-sm dark:bg-white/10 dark:text-white" : "text-stone-400 hover:text-stone-600 dark:text-stone-500 dark:hover:text-stone-300"}`}
              >
                A partes iguales
              </button>
            </div>
            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] leading-5 text-stone-400 dark:text-stone-500">
              <FiInfo className="mt-0.5 shrink-0" size={13} />
              {order.modoReparto === "igualitario"
                ? "El total final se divide entre todas las personas, incluidos envío y descuento."
                : "El envío se divide a partes iguales y el descuento se prorratea según los productos."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="order-shipping" className="input-label items-center gap-1.5"><FiTruck size={13} /> Envío</label>
              <div className="relative">
                <input
                  id="order-shipping"
                  type="text"
                  inputMode="decimal"
                  className="input-control px-3 py-2.5 pr-7 tabular-nums"
                  value={order.envio}
                  onChange={(event) => onSettingChange("envio", event.target.value)}
                  placeholder="0,00"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">€</span>
              </div>
            </div>
            <div>
              <label htmlFor="order-discount" className="input-label items-center gap-1.5"><FiTag size={13} /> Descuento</label>
              <div className="relative">
                <input
                  id="order-discount"
                  type="text"
                  inputMode="decimal"
                  className="input-control px-3 py-2.5 pr-7 tabular-nums"
                  value={order.descuento}
                  onChange={(event) => onSettingChange("descuento", event.target.value)}
                  placeholder="0,00"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">€</span>
              </div>
            </div>
            {discountIsCapped && totals.subtotalProductos > 0 && (
              <p className="col-span-2 text-[11px] leading-4 text-amber-600 dark:text-amber-400">
                El descuento aplicado no puede superar el subtotal de productos.
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="order-note" className="input-label mb-0">Nota para el pedido</label>
              <span className="text-[10px] text-stone-400">{order.nota.length}/240</span>
            </div>
            <textarea
              id="order-note"
              className="input-control min-h-[82px] resize-none"
              value={order.nota}
              onChange={(event) => onSettingChange("nota", event.target.value)}
              placeholder="Sin cebolla, entregar a las 21:30…"
              maxLength={240}
            />
          </div>

          <div className="space-y-2.5 border-t border-stone-100 pt-5 text-sm dark:border-white/[0.07]">
            <div className="flex items-center justify-between gap-4 text-stone-500 dark:text-stone-400">
              <span>Total aportado</span>
              <span className="font-semibold tabular-nums text-stone-700 dark:text-stone-200">{formatCurrency(totals.aportado)}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-stone-500 dark:text-stone-400">
              <span>Pendiente de cobro</span>
              <span className={`font-semibold tabular-nums ${totals.pendiente > 0 ? "text-red-600 dark:text-red-400" : "text-stone-700 dark:text-stone-200"}`}>{formatCurrency(totals.pendiente)}</span>
            </div>
            <div className="flex items-center justify-between gap-4 text-stone-500 dark:text-stone-400">
              <span>Cambio a devolver</span>
              <span className={`font-semibold tabular-nums ${totals.cambio > 0 ? "text-amber-600 dark:text-amber-400" : "text-stone-700 dark:text-stone-200"}`}>{formatCurrency(totals.cambio)}</span>
            </div>
          </div>

          <div className={`flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-xs font-semibold leading-5 ${
            isSettled
              ? "bg-brand-50 text-brand-800 dark:bg-brand-500/10 dark:text-brand-300"
              : isEmpty
                ? "bg-stone-50 text-stone-500 dark:bg-white/[0.04] dark:text-stone-400"
                : "bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
          }`} aria-live="polite">
            {isSettled ? <FiCheckCircle className="mt-0.5 shrink-0" size={16} /> : isEmpty ? <FiDollarSign className="mt-0.5 shrink-0" size={16} /> : <FiAlertCircle className="mt-0.5 shrink-0" size={16} />}
            <span>
              {isEmpty
                ? "Añade personas para empezar a cuadrar la cuenta."
                : isSettled
                  ? "Todo cuadrado. Nadie debe nada ni espera cambio."
                  : `${formatCurrency(totals.pendiente)} por cobrar y ${formatCurrency(totals.cambio)} de cambio por devolver.`}
            </span>
          </div>

          <div className="space-y-3">
            <button type="button" className="btn-primary w-full" onClick={onCopy} disabled={isEmpty}>
              {copied ? <FiCheck size={17} /> : <FiCopy size={17} />}
              {copied ? "Resumen copiado" : "Copiar para WhatsApp"}
            </button>
            <button type="button" className="btn-secondary w-full" onClick={onExport} disabled={isEmpty}>
              <FiDownload size={16} /> Exportar cuenta en CSV
            </button>
          </div>

          <p className="flex items-center justify-center gap-1.5 text-center text-[11px] text-stone-400 dark:text-stone-500">
            <FiLock size={12} /> Guardado automático en este dispositivo
          </p>
        </div>
      </div>
    </aside>
  );
}
